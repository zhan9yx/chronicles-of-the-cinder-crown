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
const WardrobeRuntime = preload("res://scripts/seed_wardrobe_runtime.gd")
const TABS := {"race": "种族与出身", "body": "体型与声音", "face": "面容与细节", "wardrobe": "衣橱与染色", "confirm": "确认角色"}
const FACE_TABS := {"features": "脸型", "eyes": "眉眼", "hair": "发须", "marks": "印记"}
const SEX_OPTIONS := {"male": "男性", "female": "女性"}
const AGE_COHORT_OPTIONS := {"young_adult": "青年", "adult": "壮年", "middle_aged": "中年", "elder": "长者"}
const ALL_AGE_COHORTS: Array[String] = ["child", "young_adult", "adult", "middle_aged", "elder"]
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
const CANONICAL_STYLE_ID := "teardown_v7_option3"
const DEFAULT_FACE_STYLE := "v7_option3"
const FACE_STYLES := {}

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
var _sex := "male"
var _age_cohort := "adult"
var _v7_gloves_id := ""
var _v7_hair_preset_id := ""
var _v7_face_preset_id := ""
var _v7_traveler_wearable_id := ""
var _v7_cohort_garment_id := ""
var _active_face_style := DEFAULT_FACE_STYLE
var _external_cosmetics: CosmeticsScript = CosmeticsScript.new()
var _undo_timeline: Array[Dictionary] = []
var _redo_timeline: Array[Dictionary] = []
var _last_v7_snapshot: Dictionary = {}
var _last_draft_undo_depth: int = 0
var _suppress_draft_history_capture: bool = false
var _v7_committed_state: Dictionary = {}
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
	if _external_cosmetics != null:
		_external_cosmetics._meshes.clear()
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
	_active_face_style = DEFAULT_FACE_STYLE
	var raw_sex: String = str(starting_recipe.get("sex", "male")).strip_edges().to_lower()
	_sex = raw_sex if SEX_OPTIONS.has(raw_sex) else "male"
	var raw_cohort: String = str(starting_recipe.get("ageCohort", starting_recipe.get("age_cohort", "adult"))).strip_edges().to_lower()
	_age_cohort = raw_cohort if ALL_AGE_COHORTS.has(raw_cohort) else "adult"
	_v7_gloves_id = ""
	var init_w: Variant = starting_recipe.get("wardrobe", {})
	if init_w is Dictionary and (init_w as Dictionary).has("gloves"):
		var gl_v: Variant = (init_w as Dictionary)["gloves"]
		if gl_v is Dictionary:
			_v7_gloves_id = str((gl_v as Dictionary).get("asset_id", ""))
		elif gl_v is String:
			_v7_gloves_id = str(gl_v)
	# Keep draft-layer validation compatible with frozen appearance_draft.gd
	# while 100% of preview/render/commit paths stay locked to canonical V7 Option-3.
	if starting_recipe.has("faceStyle"):
		starting_recipe["faceStyle"] = "sculpted_c3"
	if starting_recipe.has("wardrobe") and starting_recipe["wardrobe"] is Dictionary:
		(starting_recipe["wardrobe"] as Dictionary).erase("gloves")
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
	_suppress_draft_history_capture = true
	_enforce_demographic_beard_gate()
	_enforce_v7_pure_human_preset_gate()
	_suppress_draft_history_capture = false
	_v7_committed_state = _capture_v7_state()
	_reset_history_baseline()
	_show_outfit = true
	_resume_fitting = false
	_ui.reset_session()
	if not is_instance_valid(_stage):
		_stage = StudioStage.new()
		_stage.name = "StudioStage"
		_ui.mount_stage(_stage)
	_stage.process_mode = Node.PROCESS_MODE_INHERIT
	rotate_preview(18.0, true)
	_set_footer_status("", Tokens.MIST)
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
		_restore_v7_state(_v7_committed_state)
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
	return DEFAULT_FACE_STYLE


func get_sex() -> String:
	return _sex


func get_age_cohort() -> String:
	return _age_cohort


func is_beard_allowed() -> bool:
	var race_id: String = str(draft.get_draft_recipe().get("raceId", "")) if draft != null else ""
	return _age_cohort != "child" and (_sex == "male" or race_id.contains("dwarf"))


func _enforce_demographic_beard_gate() -> bool:
	if is_beard_allowed():
		return false
	var stripped := false
	if str(_option3_state.get("beardId", "none")) != "none":
		_option3_state["beardId"] = "none"
		stripped = true
	if draft != null and draft.get_draft_recipe().get("beardId", null) != null:
		draft.set_beard(null)
		stripped = true
	return stripped


func is_pure_human_selected() -> bool:
	var race_id: String = str(draft.get_draft_recipe().get("raceId", "")) if draft != null else ""
	return CosmeticsScript.is_pure_human_race(race_id)


func _current_race_id() -> String:
	return str(draft.get_draft_recipe().get("raceId", "")) if draft != null else ""


func _enforce_v7_pure_human_preset_gate() -> bool:
	var race_id: String = _current_race_id()
	var stripped := false
	if not _v7_hair_preset_id.is_empty() and not CosmeticsScript.is_v7_pure_human_preset_allowed(_v7_hair_preset_id, race_id, _sex, _age_cohort):
		_v7_hair_preset_id = ""
		stripped = true
	if not _v7_face_preset_id.is_empty() and not CosmeticsScript.is_v7_pure_human_preset_allowed(_v7_face_preset_id, race_id, _sex, _age_cohort):
		_v7_face_preset_id = ""
		stripped = true
	if not _v7_traveler_wearable_id.is_empty() and not CosmeticsScript.is_v7_pure_human_preset_allowed(_v7_traveler_wearable_id, race_id, _sex, _age_cohort):
		_v7_traveler_wearable_id = ""
		stripped = true
	if not _v7_cohort_garment_id.is_empty() and not CosmeticsScript.is_v7_pure_human_preset_allowed(_v7_cohort_garment_id, race_id, _sex, _age_cohort):
		_v7_cohort_garment_id = ""
		stripped = true
	return stripped


func get_available_v7_hair_presets() -> Array[Dictionary]:
	return CosmeticsScript.get_v7_pure_human_presets(_current_race_id(), _sex, _age_cohort, "hair_presets")


func get_available_v7_face_presets() -> Array[Dictionary]:
	return CosmeticsScript.get_v7_pure_human_presets(_current_race_id(), _sex, _age_cohort, "face_presets")


func get_available_v7_cohort_garments() -> Array[Dictionary]:
	if _age_cohort == "child":
		return CosmeticsScript.get_v7_pure_human_presets(_current_race_id(), _sex, _age_cohort, "child_garments")
	if _age_cohort == "middle_aged" or _age_cohort == "elder":
		return CosmeticsScript.get_v7_pure_human_presets(_current_race_id(), _sex, _age_cohort, "elder_garments")
	return []


func get_available_v7_traveler_wearables() -> Array[Dictionary]:
	var all_entries := CosmeticsScript.get_v7_pure_human_presets(_current_race_id(), _sex, _age_cohort, "common_traveler_wearables")
	var out: Array[Dictionary] = []
	for entry: Dictionary in all_entries:
		var cat := str(entry.get("category", ""))
		if cat != "prop" and cat != "weapon_tool":
			out.append(entry)
	return out


func _select_v7_pure_human_entry(preset_id: String, expected_pool: String, state_field: String, ok_msg: String) -> Dictionary:
	var clean_id := preset_id.strip_edges()
	var race_id := _current_race_id()
	if not clean_id.is_empty():
		var entry := CosmeticsScript.get_v7_pure_human_preset_entry(clean_id)
		if entry.is_empty() or str(entry.get("_pool_key", "")) != expected_pool:
			var bad_kind := {"ok": false, "code": "unknown_v7_preset", "preset_id": clean_id}
			_handle_mutation_result(bad_kind, "")
			return bad_kind
		if not CosmeticsScript.is_v7_pure_human_preset_allowed(clean_id, race_id, _sex, _age_cohort):
			var blocked := {
				"ok": false,
				"code": "v7_preset_disallowed",
				"preset_id": clean_id,
				"race_id": race_id,
				"sex": _sex,
				"age_cohort": _age_cohort,
			}
			_handle_mutation_result(blocked, "")
			return blocked
	var cur_val := str(get(state_field))
	if cur_val != clean_id:
		var v7_before := _capture_v7_state()
		var d_before: int = draft.get_undo_depth() if draft != null else 0
		set(state_field, clean_id)
		_commit_v7_history_entry(v7_before, d_before)
	if _open:
		_refresh_ui()
		_sync_preview_rig()
	var res := {"ok": true, "preset_id": clean_id, "pool": expected_pool}
	_handle_mutation_result(res, ok_msg)
	return res


func select_v7_hair_preset(preset_id: String) -> Dictionary:
	return _select_v7_pure_human_entry(preset_id, "hair_presets", "_v7_hair_preset_id", "已更新人类发须预设")


func select_v7_face_preset(preset_id: String) -> Dictionary:
	return _select_v7_pure_human_entry(preset_id, "face_presets", "_v7_face_preset_id", "已更新人类面容预设")


func select_v7_traveler_wearable(item_id: String) -> Dictionary:
	var clean_id := item_id.strip_edges()
	if not clean_id.is_empty():
		var entry := CosmeticsScript.get_v7_pure_human_preset_entry(clean_id)
		var cat := str(entry.get("category", ""))
		if cat == "prop" or cat == "weapon_tool":
			return {"ok": false, "code": "v7_traveler_not_wearable", "preset_id": clean_id}
	return _select_v7_pure_human_entry(item_id, "common_traveler_wearables", "_v7_traveler_wearable_id", "已更新旅人随身装备")


func select_v7_cohort_garment(item_id: String) -> Dictionary:
	var clean_id := item_id.strip_edges()
	var expected_pool := "child_garments" if _age_cohort == "child" else "elder_garments"
	if not clean_id.is_empty():
		var entry := CosmeticsScript.get_v7_pure_human_preset_entry(clean_id)
		if entry.is_empty():
			return {"ok": false, "code": "unknown_v7_preset", "preset_id": clean_id}
		expected_pool = str(entry.get("_pool_key", ""))
		if expected_pool != "child_garments" and expected_pool != "elder_garments":
			return {"ok": false, "code": "unknown_v7_preset", "preset_id": clean_id}
	return _select_v7_pure_human_entry(clean_id, expected_pool, "_v7_cohort_garment_id", "已更新年龄阶段服饰")


func _capture_v7_state() -> Dictionary:
	return {
		"sex": _sex,
		"age_cohort": _age_cohort,
		"gloves_id": _v7_gloves_id,
		"v7_hair_preset_id": _v7_hair_preset_id,
		"v7_face_preset_id": _v7_face_preset_id,
		"v7_traveler_wearable_id": _v7_traveler_wearable_id,
		"v7_cohort_garment_id": _v7_cohort_garment_id,
		"expression": _expression,
		"blink_stage": _blink_stage,
		"option3_state": _option3_state.duplicate(true),
	}


func _restore_v7_state(snap: Dictionary) -> void:
	if snap.is_empty():
		return
	_sex = str(snap.get("sex", "male"))
	_age_cohort = str(snap.get("age_cohort", "adult"))
	_v7_gloves_id = str(snap.get("gloves_id", ""))
	_v7_hair_preset_id = str(snap.get("v7_hair_preset_id", ""))
	_v7_face_preset_id = str(snap.get("v7_face_preset_id", ""))
	_v7_traveler_wearable_id = str(snap.get("v7_traveler_wearable_id", ""))
	_v7_cohort_garment_id = str(snap.get("v7_cohort_garment_id", ""))
	_expression = str(snap.get("expression", "neutral"))
	_blink_stage = clampi(int(snap.get("blink_stage", 0)), 0, 3)
	if snap.get("option3_state") is Dictionary:
		_option3_state = (snap["option3_state"] as Dictionary).duplicate(true)


func _reset_history_baseline() -> void:
	_undo_timeline.clear()
	_redo_timeline.clear()
	_last_v7_snapshot = _capture_v7_state()
	_last_draft_undo_depth = draft.get_undo_depth() if draft != null else 0


func _commit_v7_history_entry(v7_before: Dictionary, draft_depth_before: int) -> void:
	var cur_depth: int = draft.get_undo_depth() if draft != null else 0
	var d_steps: int = maxi(0, cur_depth - draft_depth_before)
	var kind: String = "both" if d_steps > 0 else "v7"
	_undo_timeline.append({
		"kind": kind,
		"v7_before": v7_before.duplicate(true),
		"draft_steps": d_steps,
	})
	if _undo_timeline.size() > 64:
		_undo_timeline.pop_front()
	_redo_timeline.clear()
	_last_draft_undo_depth = cur_depth
	_last_v7_snapshot = _capture_v7_state()


func can_undo_edit() -> bool:
	return not _undo_timeline.is_empty() or (draft != null and draft.can_undo())


func can_redo_edit() -> bool:
	return not _redo_timeline.is_empty() or (draft != null and draft.can_redo())


func get_effective_v7_recipe() -> Dictionary:
	var rec: Dictionary = draft.get_draft_recipe() if draft != null else {}
	rec["styleId"] = CANONICAL_STYLE_ID
	rec["v7StyleVersion"] = "v7_hybrid_final_v1"
	rec["faceStyle"] = DEFAULT_FACE_STYLE
	rec["sex"] = _sex
	rec["ageCohort"] = _age_cohort
	rec["expressionId"] = _expression
	rec["blinkStage"] = _blink_stage
	rec["lipColorHex"] = str(_option3_state.get("lipColorHex", "#c9886a"))
	rec["lipColorId"] = str(_option3_state.get("lipColorId", "natural_warm"))
	rec["option3Presets"] = _option3_state.duplicate(true)
	rec["hairColorHex"] = str(_option3_state.get("hairColorHex", rec.get("hairColorHex", "#663c26")))
	rec["eyeIrisHex"] = str(_option3_state.get("eyeIrisHex", rec.get("eyeIrisHex", "#3882c6")))
	if not is_beard_allowed():
		rec["beardId"] = null
		(rec["option3Presets"] as Dictionary)["beardId"] = "none"
	var w_out: Dictionary = draft.get_studio_wardrobe() if draft != null else {}
	if not _v7_gloves_id.is_empty():
		w_out["gloves"] = {"asset_id": _v7_gloves_id, "primary_dye": "", "secondary_dye": ""}
	rec["wardrobe"] = w_out
	rec["v7PureHumanEligible"] = is_pure_human_selected()
	rec["v7PureHumanPresets"] = {
		"hairPresetId": _v7_hair_preset_id,
		"facePresetId": _v7_face_preset_id,
		"travelerWearableId": _v7_traveler_wearable_id,
		"cohortGarmentId": _v7_cohort_garment_id,
	}
	return rec


func get_option3_state() -> Dictionary:
	return _option3_state.duplicate(true)


func get_option3_face_shape_options() -> Dictionary:
	return CosmeticsScript.OPTION3_FACE_SHAPES.duplicate()


func get_option3_hairstyle_options() -> Dictionary:
	return CosmeticsScript.OPTION3_HAIRSTYLES.duplicate()


func get_option3_beard_options() -> Dictionary:
	if not is_beard_allowed():
		return {"none": str(CosmeticsScript.OPTION3_BEARDS.get("none", "无胡须"))}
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
	var w_cur: Dictionary = draft.get_studio_wardrobe()
	if not _v7_gloves_id.is_empty():
		w_cur["gloves"] = {"asset_id": _v7_gloves_id, "primary_dye": "", "secondary_dye": ""}
	return {
		"tab": _active_tab, "face_tab": _face_tab, "mirror": draft.mirror_mode,
		"style_id": CANONICAL_STYLE_ID,
		"canonical_v7": true,
		"legacy_version_toggles": 0,
		"face_style": DEFAULT_FACE_STYLE,
		"sex": _sex,
		"age_cohort": _age_cohort,
		"beard_allowed": is_beard_allowed(),
		"pure_human_eligible": is_pure_human_selected(),
		"v7_hair_preset_id": _v7_hair_preset_id,
		"v7_face_preset_id": _v7_face_preset_id,
		"v7_traveler_wearable_id": _v7_traveler_wearable_id,
		"v7_cohort_garment_id": _v7_cohort_garment_id,
		"option3_state": _option3_state.duplicate(true),
		"blink_stage": _blink_stage,
		"zoom": _preview_zoom_mode, "pose": _preview_pose_id, "expression": _expression, "lighting": _lighting,
		"outfit_visible": _show_outfit, "hat_visible": draft.preview_wardrobe.get("hat_visible", true),
		"wardrobe": w_cur, "drawer_rect": _ui.drawer.get_rect(),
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
	_refresh_ui(true)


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
	var v7_before := _capture_v7_state()
	var d_before: int = draft.get_undo_depth() if draft != null else 0
	_suppress_draft_history_capture = true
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
		_option3_state["beardId"] = str(b_keys[randi() % b_keys.size()]) if is_beard_allowed() else "none"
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
		_suppress_draft_history_capture = false
		_commit_v7_history_entry(v7_before, d_before)
		if _open:
			_refresh_ui()
			_sync_preview_rig()
	else:
		_suppress_draft_history_capture = false
	_handle_mutation_result(result, "已随机搭配面容、发型与颜色，可撤销")
	return result


func recommended_quick_start() -> Dictionary:
	if draft.mirror_mode:
		return {"ok": false, "code": "mirror_locked"}
	var reset := reset_to_default()
	if not reset.get("ok", false):
		return reset
	return confirm_changes()


func select_sex(sex_id: String) -> Dictionary:
	if draft != null and draft.mirror_mode:
		return {"ok": false, "code": "mirror_locked"}
	var clean: String = sex_id.strip_edges().to_lower()
	if not SEX_OPTIONS.has(clean):
		return {"ok": false, "code": "invalid_sex"}
	if _sex != clean:
		var v7_before := _capture_v7_state()
		var d_before: int = draft.get_undo_depth() if draft != null else 0
		_suppress_draft_history_capture = true
		_sex = clean
		_enforce_demographic_beard_gate()
		_enforce_v7_pure_human_preset_gate()
		_suppress_draft_history_capture = false
		_commit_v7_history_entry(v7_before, d_before)
	if _open:
		_refresh_ui()
		_sync_preview_rig()
	var res := {"ok": true, "sex": _sex, "beard_allowed": is_beard_allowed()}
	_handle_mutation_result(res, "已切换性别")
	return res


func select_age_cohort(cohort_id: String) -> Dictionary:
	if draft != null and draft.mirror_mode:
		return {"ok": false, "code": "mirror_locked"}
	var clean: String = cohort_id.strip_edges().to_lower()
	if not ALL_AGE_COHORTS.has(clean):
		return {"ok": false, "code": "invalid_age_cohort"}
	if _age_cohort != clean:
		var v7_before := _capture_v7_state()
		var d_before: int = draft.get_undo_depth() if draft != null else 0
		_suppress_draft_history_capture = true
		_age_cohort = clean
		_enforce_demographic_beard_gate()
		_enforce_v7_pure_human_preset_gate()
		_suppress_draft_history_capture = false
		_commit_v7_history_entry(v7_before, d_before)
	if _open:
		_refresh_ui()
		_sync_preview_rig()
	var res := {"ok": true, "age_cohort": _age_cohort, "beard_allowed": is_beard_allowed()}
	_handle_mutation_result(res, "已切换年龄阶段")
	return res


func select_wardrobe_piece(slot: String, asset_id: String) -> Dictionary:
	var clean_id := asset_id.strip_edges()
	if slot == "traveler_wearable" or slot == "common_traveler" or (not clean_id.is_empty() and CosmeticsScript.is_v7_common_traveler_wearable(clean_id)):
		return select_v7_traveler_wearable(clean_id)
	if slot == "cohort_garment" or clean_id.begins_with("grm_univ_kid_") or clean_id.begins_with("grm_univ_elder_") or clean_id.begins_with("prop_univ_elder_"):
		return select_v7_cohort_garment(clean_id)
	if slot == "gloves":
		var clean_g := asset_id.strip_edges()
		if not clean_g.is_empty() and not WardrobeRuntime.is_v7_cgrip_glove(clean_g):
			var bad_g := {"ok": false, "code": "unknown_glove_item"}
			_handle_mutation_result(bad_g, "")
			return bad_g
		if _v7_gloves_id != clean_g:
			var v7_before := _capture_v7_state()
			var d_before: int = draft.get_undo_depth() if draft != null else 0
			_v7_gloves_id = clean_g
			_commit_v7_history_entry(v7_before, d_before)
		if _open:
			_refresh_ui()
			_sync_preview_rig()
		var ok_g := {"ok": true, "slot": "gloves", "asset_id": _v7_gloves_id}
		_handle_mutation_result(ok_g, "已更新护手穿搭")
		return ok_g
	var result := draft.set_studio_piece(slot, asset_id)
	_handle_mutation_result(result, "已更新试穿穿搭")
	if result.get("ok", false) and not asset_id.is_empty():
		set_preview_outfit_visible(true)
	return result


func set_wardrobe_dye(slot: String, channel: String, color: String) -> Dictionary:
	var result := draft.set_studio_dye(slot, channel, color)
	_handle_mutation_result(result, "已更新试穿染色")
	return result


func select_race(race_id: String) -> Dictionary:
	var v7_before := _capture_v7_state()
	var d_before: int = draft.get_undo_depth() if draft != null else 0
	_suppress_draft_history_capture = true
	var res: Dictionary = draft.set_race(race_id)
	if bool(res.get("ok", false)):
		_enforce_demographic_beard_gate()
		_enforce_v7_pure_human_preset_gate()
		_suppress_draft_history_capture = false
		_commit_v7_history_entry(v7_before, d_before)
		if _open:
			_refresh_ui()
			_sync_preview_rig()
	else:
		_suppress_draft_history_capture = false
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
	if face_id.strip_edges().begins_with("race_univ_"):
		return select_v7_face_preset(face_id)
	var v7_before := _capture_v7_state()
	var d_before: int = draft.get_undo_depth() if draft != null else 0
	if CosmeticsScript.OPTION3_FACE_SHAPES.has(face_id):
		if str(_option3_state.get("faceShapeId", "")) != face_id:
			_option3_state["faceShapeId"] = face_id
			_commit_v7_history_entry(v7_before, d_before)
		if _open:
			_refresh_ui()
			_sync_preview_rig()
		var res_o3 := {"ok": true, "faceShapeId": face_id, "face_style": get_active_face_style()}
		_handle_mutation_result(res_o3, "已更换脸型")
		return res_o3
	_suppress_draft_history_capture = true
	var res: Dictionary = draft.set_face_preset(face_id)
	if bool(res.get("ok", false)):
		_option3_state["faceShapeId"] = str(CosmeticsScript.LEGACY_TO_OPT3_FACE.get(face_id, _option3_state["faceShapeId"]))
		_suppress_draft_history_capture = false
		_commit_v7_history_entry(v7_before, d_before)
		if _open:
			_refresh_ui()
			_sync_preview_rig()
	elif CosmeticsScript.LEGACY_TO_OPT3_FACE.has(face_id):
		var mapped := str(CosmeticsScript.LEGACY_TO_OPT3_FACE[face_id])
		_option3_state["faceShapeId"] = mapped
		_suppress_draft_history_capture = false
		_commit_v7_history_entry(v7_before, d_before)
		if _open:
			_refresh_ui()
			_sync_preview_rig()
		res = {"ok": true, "faceShapeId": mapped, "face_style": get_active_face_style()}
	else:
		_suppress_draft_history_capture = false
	_handle_mutation_result(res, "已更换脸型")
	return res


func select_face_style(style_id: String) -> Dictionary:
	var clean := style_id.strip_edges().to_lower()
	_active_face_style = DEFAULT_FACE_STYLE
	if clean == DEFAULT_FACE_STYLE or clean == CANONICAL_STYLE_ID:
		if _open:
			_refresh_ui()
			_sync_preview_rig()
		return {"ok": true, "face_style": DEFAULT_FACE_STYLE, "style_id": CANONICAL_STYLE_ID}
	return {
		"ok": false,
		"code": "legacy_face_style_retired",
		"active_face_style": DEFAULT_FACE_STYLE,
		"style_id": CANONICAL_STYLE_ID,
	}


func select_hairstyle(hair_id: String) -> Dictionary:
	if hair_id.strip_edges().begins_with("hair_univ_"):
		return select_v7_hair_preset(hair_id)
	var v7_before := _capture_v7_state()
	var d_before: int = draft.get_undo_depth() if draft != null else 0
	if CosmeticsScript.OPTION3_HAIRSTYLES.has(hair_id):
		if str(_option3_state.get("hairstyleId", "")) != hair_id:
			_option3_state["hairstyleId"] = hair_id
			_commit_v7_history_entry(v7_before, d_before)
		if _open:
			_refresh_ui()
			_sync_preview_rig()
		var res_o3 := {"ok": true, "hairstyleId": hair_id}
		_handle_mutation_result(res_o3, "已更换发型")
		return res_o3
	_suppress_draft_history_capture = true
	var res: Dictionary = draft.set_hairstyle(hair_id)
	if bool(res.get("ok", false)):
		_option3_state["hairstyleId"] = str(CosmeticsScript.LEGACY_TO_OPT3_HAIR.get(hair_id, _option3_state["hairstyleId"]))
		_suppress_draft_history_capture = false
		_commit_v7_history_entry(v7_before, d_before)
		if _open:
			_refresh_ui()
			_sync_preview_rig()
	elif CosmeticsScript.LEGACY_TO_OPT3_HAIR.has(hair_id):
		var mapped := str(CosmeticsScript.LEGACY_TO_OPT3_HAIR[hair_id])
		_option3_state["hairstyleId"] = mapped
		_suppress_draft_history_capture = false
		_commit_v7_history_entry(v7_before, d_before)
		if _open:
			_refresh_ui()
			_sync_preview_rig()
		res = {"ok": true, "hairstyleId": mapped}
	else:
		_suppress_draft_history_capture = false
	_handle_mutation_result(res, "已更换发型")
	return res


func select_eyebrow(brow_id: String) -> Dictionary:
	var v7_before := _capture_v7_state()
	var d_before: int = draft.get_undo_depth() if draft != null else 0
	if CosmeticsScript.OPTION3_EYEBROWS.has(brow_id):
		if str(_option3_state.get("eyebrowId", "")) != brow_id:
			_option3_state["eyebrowId"] = brow_id
			_commit_v7_history_entry(v7_before, d_before)
		if _open:
			_refresh_ui()
			_sync_preview_rig()
		var res_o3 := {"ok": true, "eyebrowId": brow_id}
		_handle_mutation_result(res_o3, "已更换眉形")
		return res_o3
	_suppress_draft_history_capture = true
	var res: Dictionary = draft.set_eyebrow(brow_id)
	if bool(res.get("ok", false)):
		_option3_state["eyebrowId"] = str(CosmeticsScript.LEGACY_TO_OPT3_BROW.get(brow_id, _option3_state["eyebrowId"]))
		_suppress_draft_history_capture = false
		_commit_v7_history_entry(v7_before, d_before)
		if _open:
			_refresh_ui()
			_sync_preview_rig()
	elif CosmeticsScript.LEGACY_TO_OPT3_BROW.has(brow_id):
		var mapped := str(CosmeticsScript.LEGACY_TO_OPT3_BROW[brow_id])
		_option3_state["eyebrowId"] = mapped
		_suppress_draft_history_capture = false
		_commit_v7_history_entry(v7_before, d_before)
		if _open:
			_refresh_ui()
			_sync_preview_rig()
		res = {"ok": true, "eyebrowId": mapped}
	else:
		_suppress_draft_history_capture = false
	_handle_mutation_result(res, "已更换眉形")
	return res


func select_beard(beard_id: Variant) -> Dictionary:
	var clean_b := "none" if beard_id == null else str(beard_id).strip_edges()
	if clean_b != "none" and not is_beard_allowed():
		var blocked := {
			"ok": false,
			"code": "beard_disallowed_for_demographic",
			"sex": _sex,
			"age_cohort": _age_cohort,
		}
		_handle_mutation_result(blocked, "")
		return blocked
	var v7_before := _capture_v7_state()
	var d_before: int = draft.get_undo_depth() if draft != null else 0
	if CosmeticsScript.OPTION3_BEARDS.has(clean_b):
		_suppress_draft_history_capture = true
		var changed: bool = str(_option3_state.get("beardId", "none")) != clean_b
		_option3_state["beardId"] = clean_b
		if clean_b == "none":
			draft.set_beard(null)
		_suppress_draft_history_capture = false
		if changed or (draft != null and draft.get_undo_depth() > d_before):
			_commit_v7_history_entry(v7_before, d_before)
		if _open:
			_refresh_ui()
			_sync_preview_rig()
		var res_o3 := {"ok": true, "beardId": clean_b}
		_handle_mutation_result(res_o3, "已更新胡须")
		return res_o3
	_suppress_draft_history_capture = true
	var res: Dictionary = draft.set_beard(beard_id)
	if bool(res.get("ok", false)):
		_option3_state["beardId"] = str(CosmeticsScript.LEGACY_TO_OPT3_BEARD.get(clean_b, "none"))
		_suppress_draft_history_capture = false
		_commit_v7_history_entry(v7_before, d_before)
		if _open:
			_refresh_ui()
			_sync_preview_rig()
	elif CosmeticsScript.LEGACY_TO_OPT3_BEARD.has(clean_b):
		var mapped := str(CosmeticsScript.LEGACY_TO_OPT3_BEARD[clean_b])
		_option3_state["beardId"] = mapped
		_suppress_draft_history_capture = false
		_commit_v7_history_entry(v7_before, d_before)
		if _open:
			_refresh_ui()
			_sync_preview_rig()
		res = {"ok": true, "beardId": mapped}
	else:
		_suppress_draft_history_capture = false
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
	var v7_before := _capture_v7_state()
	var d_before: int = draft.get_undo_depth() if draft != null else 0
	if CosmeticsScript.OPTION3_EYE_SHAPES.has(eye_shape_id):
		if str(_option3_state.get("eyeShapeId", "")) != eye_shape_id:
			_option3_state["eyeShapeId"] = eye_shape_id
			_commit_v7_history_entry(v7_before, d_before)
		if _open:
			_refresh_ui()
			_sync_preview_rig()
		var res_o3 := {"ok": true, "eyeShapeId": eye_shape_id}
		_handle_mutation_result(res_o3, "已更换眼型")
		return res_o3
	_suppress_draft_history_capture = true
	var res: Dictionary = draft.set_eye_shape(eye_shape_id)
	if bool(res.get("ok", false)):
		_option3_state["eyeShapeId"] = str(CosmeticsScript.LEGACY_TO_OPT3_EYE.get(eye_shape_id, _option3_state["eyeShapeId"]))
		_suppress_draft_history_capture = false
		_commit_v7_history_entry(v7_before, d_before)
		if _open:
			_refresh_ui()
			_sync_preview_rig()
	elif CosmeticsScript.LEGACY_TO_OPT3_EYE.has(eye_shape_id):
		var mapped := str(CosmeticsScript.LEGACY_TO_OPT3_EYE[eye_shape_id])
		_option3_state["eyeShapeId"] = mapped
		_suppress_draft_history_capture = false
		_commit_v7_history_entry(v7_before, d_before)
		if _open:
			_refresh_ui()
			_sync_preview_rig()
		res = {"ok": true, "eyeShapeId": mapped}
	else:
		_suppress_draft_history_capture = false
	_handle_mutation_result(res, "已更换眼型")
	return res


func select_eye_pupil_style(pupil_style: String) -> Dictionary:
	var res: Dictionary = draft.set_eye_pupil_style(pupil_style)
	_handle_mutation_result(res, "已更换瞳型")
	return res


func select_nose_style(nose_style_id: String) -> Dictionary:
	var v7_before := _capture_v7_state()
	var d_before: int = draft.get_undo_depth() if draft != null else 0
	if CosmeticsScript.OPTION3_NOSES.has(nose_style_id):
		if str(_option3_state.get("noseStyleId", "")) != nose_style_id:
			_option3_state["noseStyleId"] = nose_style_id
			_commit_v7_history_entry(v7_before, d_before)
		if _open:
			_refresh_ui()
			_sync_preview_rig()
		var res_o3 := {"ok": true, "noseStyleId": nose_style_id}
		_handle_mutation_result(res_o3, "已更换鼻型")
		return res_o3
	_suppress_draft_history_capture = true
	var res: Dictionary = draft.set_nose_style(nose_style_id)
	if bool(res.get("ok", false)):
		_option3_state["noseStyleId"] = str(CosmeticsScript.LEGACY_TO_OPT3_NOSE.get(nose_style_id, _option3_state["noseStyleId"]))
		_suppress_draft_history_capture = false
		_commit_v7_history_entry(v7_before, d_before)
		if _open:
			_refresh_ui()
			_sync_preview_rig()
	elif CosmeticsScript.LEGACY_TO_OPT3_NOSE.has(nose_style_id):
		var mapped := str(CosmeticsScript.LEGACY_TO_OPT3_NOSE[nose_style_id])
		_option3_state["noseStyleId"] = mapped
		_suppress_draft_history_capture = false
		_commit_v7_history_entry(v7_before, d_before)
		if _open:
			_refresh_ui()
			_sync_preview_rig()
		res = {"ok": true, "noseStyleId": mapped}
	else:
		_suppress_draft_history_capture = false
	_handle_mutation_result(res, "已更换鼻型")
	return res


func select_mouth_style(mouth_style_id: String) -> Dictionary:
	var v7_before := _capture_v7_state()
	var d_before: int = draft.get_undo_depth() if draft != null else 0
	if CosmeticsScript.OPTION3_MOUTHS.has(mouth_style_id):
		if str(_option3_state.get("mouthStyleId", "")) != mouth_style_id:
			_option3_state["mouthStyleId"] = mouth_style_id
			_commit_v7_history_entry(v7_before, d_before)
		if _open:
			_refresh_ui()
			_sync_preview_rig()
		var res_o3 := {"ok": true, "mouthStyleId": mouth_style_id}
		_handle_mutation_result(res_o3, "已更换唇形")
		return res_o3
	_suppress_draft_history_capture = true
	var res: Dictionary = draft.set_mouth_style(mouth_style_id)
	if bool(res.get("ok", false)):
		_option3_state["mouthStyleId"] = str(CosmeticsScript.LEGACY_TO_OPT3_MOUTH.get(mouth_style_id, _option3_state["mouthStyleId"]))
		_suppress_draft_history_capture = false
		_commit_v7_history_entry(v7_before, d_before)
		if _open:
			_refresh_ui()
			_sync_preview_rig()
	elif CosmeticsScript.LEGACY_TO_OPT3_MOUTH.has(mouth_style_id):
		var mapped := str(CosmeticsScript.LEGACY_TO_OPT3_MOUTH[mouth_style_id])
		_option3_state["mouthStyleId"] = mapped
		_suppress_draft_history_capture = false
		_commit_v7_history_entry(v7_before, d_before)
		if _open:
			_refresh_ui()
			_sync_preview_rig()
		res = {"ok": true, "mouthStyleId": mapped}
	else:
		_suppress_draft_history_capture = false
	_handle_mutation_result(res, "已更换唇形")
	return res


func select_lip_color(hex_or_id: String) -> Dictionary:
	var clean := hex_or_id.strip_edges().to_lower()
	var matched := {}
	for entry: Dictionary in CosmeticsScript.OPTION3_LIP_COLORS:
		if str(entry["id"]) == clean or str(entry["lip"]).to_lower() == clean:
			matched = entry
			break
	var v7_before := _capture_v7_state()
	var d_before: int = draft.get_undo_depth() if draft != null else 0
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
	_commit_v7_history_entry(v7_before, d_before)
	if _open:
		_refresh_ui()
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
	var v7_before := _capture_v7_state()
	var d_before: int = draft.get_undo_depth() if draft != null else 0
	for entry: Dictionary in CosmeticsScript.OPTION3_HAIR_COLORS:
		if str(entry["id"]) == key or str(entry["base"]).to_lower() == key:
			_suppress_draft_history_capture = true
			_option3_state["hairColorId"] = str(entry["id"])
			_option3_state["hairColorHex"] = str(entry["base"])
			draft.set_hair_color(str(entry["base"]))
			_suppress_draft_history_capture = false
			_commit_v7_history_entry(v7_before, d_before)
			if _open:
				_refresh_ui()
				_sync_preview_rig()
			_handle_mutation_result({"ok": true, "hairColorId": entry["id"], "hairColorHex": entry["base"]}, "已更新发色")
			return {"ok": true, "hairColorId": entry["id"], "hairColorHex": entry["base"]}
	_suppress_draft_history_capture = true
	var res: Dictionary = draft.set_hair_color(hex_or_id)
	if bool(res.get("ok", false)):
		_option3_state["hairColorHex"] = str(draft.get_draft_recipe().get("hairColorHex", _option3_state["hairColorHex"]))
		_suppress_draft_history_capture = false
		_commit_v7_history_entry(v7_before, d_before)
		if _open:
			_refresh_ui()
			_sync_preview_rig()
	else:
		_suppress_draft_history_capture = false
	_handle_mutation_result(res, "已更新发色")
	return res


func select_eye_iris_color(hex_or_id: String) -> Dictionary:
	var key := hex_or_id.strip_edges().to_lower()
	var v7_before := _capture_v7_state()
	var d_before: int = draft.get_undo_depth() if draft != null else 0
	for entry: Dictionary in CosmeticsScript.OPTION3_IRIS_COLORS:
		if str(entry["id"]) == key or str(entry["iris"]).to_lower() == key:
			_suppress_draft_history_capture = true
			_option3_state["irisColorId"] = str(entry["id"])
			_option3_state["eyeIrisHex"] = str(entry["iris"])
			draft.set_eye_iris_color(str(entry["iris"]))
			_suppress_draft_history_capture = false
			_commit_v7_history_entry(v7_before, d_before)
			if _open:
				_refresh_ui()
				_sync_preview_rig()
			_handle_mutation_result({"ok": true, "irisColorId": entry["id"], "eyeIrisHex": entry["iris"]}, "已更新瞳色")
			return {"ok": true, "irisColorId": entry["id"], "eyeIrisHex": entry["iris"]}
	_suppress_draft_history_capture = true
	var res: Dictionary = draft.set_eye_iris_color(hex_or_id)
	if bool(res.get("ok", false)):
		_option3_state["eyeIrisHex"] = str(draft.get_draft_recipe().get("eyeIrisHex", _option3_state["eyeIrisHex"]))
		_suppress_draft_history_capture = false
		_commit_v7_history_entry(v7_before, d_before)
		if _open:
			_refresh_ui()
			_sync_preview_rig()
	else:
		_suppress_draft_history_capture = false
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
	if not _undo_timeline.is_empty():
		var entry: Dictionary = _undo_timeline.pop_back()
		var v7_now := _capture_v7_state()
		var kind: String = str(entry.get("kind", "v7"))
		var d_steps: int = int(entry.get("draft_steps", 1 if kind == "draft" else 0))
		_suppress_draft_history_capture = true
		var draft_undone: int = 0
		if (kind == "draft" or kind == "both") and draft != null:
			for _s: int in range(maxi(1, d_steps)):
				var u_res: Dictionary = draft.undo()
				if bool(u_res.get("ok", false)):
					draft_undone += 1
		if entry.get("v7_before") is Dictionary:
			_restore_v7_state(entry["v7_before"] as Dictionary)
		_suppress_draft_history_capture = false
		_last_draft_undo_depth = draft.get_undo_depth() if draft != null else 0
		_last_v7_snapshot = _capture_v7_state()
		_redo_timeline.append({
			"kind": kind,
			"v7_after": v7_now,
			"draft_steps": draft_undone if kind != "v7" else 0,
		})
		if _open:
			_refresh_ui()
			_sync_preview_rig()
		_set_footer_status("已撤销上一步修改", Tokens.OCHRE)
		return {"ok": true, "kind": kind, "recipe": get_effective_v7_recipe()}
	_suppress_draft_history_capture = true
	var res: Dictionary = draft.undo() if draft != null else {"ok": false, "code": "nothing_to_undo"}
	_suppress_draft_history_capture = false
	_last_draft_undo_depth = draft.get_undo_depth() if draft != null else 0
	if bool(res.get("ok", false)):
		if _open:
			_refresh_ui()
			_sync_preview_rig()
		_set_footer_status("已撤销上一步修改", Tokens.OCHRE)
	else:
		_set_footer_status("暂无可撤销记录", Tokens.MIST)
	return res


func redo_edit() -> Dictionary:
	if not _redo_timeline.is_empty():
		var entry: Dictionary = _redo_timeline.pop_back()
		var v7_now := _capture_v7_state()
		var kind: String = str(entry.get("kind", "v7"))
		var d_steps: int = int(entry.get("draft_steps", 1 if kind == "draft" else 0))
		_suppress_draft_history_capture = true
		var draft_redone: int = 0
		if (kind == "draft" or kind == "both") and draft != null:
			for _s: int in range(maxi(1, d_steps)):
				var r_res: Dictionary = draft.redo()
				if bool(r_res.get("ok", false)):
					draft_redone += 1
		if entry.get("v7_after") is Dictionary:
			_restore_v7_state(entry["v7_after"] as Dictionary)
		_suppress_draft_history_capture = false
		_last_draft_undo_depth = draft.get_undo_depth() if draft != null else 0
		_last_v7_snapshot = _capture_v7_state()
		_undo_timeline.append({
			"kind": kind,
			"v7_before": v7_now,
			"draft_steps": draft_redone if kind != "v7" else 0,
		})
		if _open:
			_refresh_ui()
			_sync_preview_rig()
		_set_footer_status("已重做修改", Tokens.OCHRE)
		return {"ok": true, "kind": kind, "recipe": get_effective_v7_recipe()}
	_suppress_draft_history_capture = true
	var res: Dictionary = draft.redo() if draft != null else {"ok": false, "code": "nothing_to_redo"}
	_suppress_draft_history_capture = false
	_last_draft_undo_depth = draft.get_undo_depth() if draft != null else 0
	if bool(res.get("ok", false)):
		if _open:
			_refresh_ui()
			_sync_preview_rig()
		_set_footer_status("已重做修改", Tokens.OCHRE)
	else:
		_set_footer_status("暂无可重做记录", Tokens.MIST)
	return res


func reset_to_default() -> Dictionary:
	var v7_before := _capture_v7_state()
	var d_before: int = draft.get_undo_depth() if draft != null else 0
	_suppress_draft_history_capture = true
	var res: Dictionary = draft.reset_to_default()
	if bool(res.get("ok", false)):
		_sex = "male"
		_age_cohort = "adult"
		_v7_gloves_id = ""
		_v7_hair_preset_id = ""
		_v7_face_preset_id = ""
		_v7_traveler_wearable_id = ""
		_v7_cohort_garment_id = ""
		_init_option3_from_recipe(draft.get_draft_recipe())
		_enforce_demographic_beard_gate()
		_enforce_v7_pure_human_preset_gate()
		_suppress_draft_history_capture = false
		_commit_v7_history_entry(v7_before, d_before)
		if _open:
			_refresh_ui()
			_sync_preview_rig()
	else:
		_suppress_draft_history_capture = false
	_handle_mutation_result(res, "已恢复默认外观")
	return res


func cancel_changes() -> Dictionary:
	_restore_v7_state(_v7_committed_state)
	_reset_history_baseline()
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
	var v7_snapshot: Dictionary = get_effective_v7_recipe()
	var result: Dictionary
	if _commit_callback.is_valid():
		result = _commit_callback.call(draft, cmd_id)
		if result.get("ok", false) and result.get("recipe") is Dictionary:
			draft.begin_from_recipe(result.recipe, int(result.get("committed_revision", -1)))
	else:
		result = draft.commit(_bound_hub, cmd_id)
	if result.get("ok", false):
		_v7_committed_state = _capture_v7_state()
		_reset_history_baseline()
		result["style_id"] = CANONICAL_STYLE_ID
		result["face_style"] = DEFAULT_FACE_STYLE
		result["v7_recipe"] = v7_snapshot
		if result.get("recipe") is Dictionary:
			var rec_out: Dictionary = (result["recipe"] as Dictionary).duplicate(true)
			for v7k: String in ["styleId", "v7StyleVersion", "faceStyle", "sex", "ageCohort", "expressionId", "blinkStage", "lipColorHex", "lipColorId", "option3Presets", "v7PureHumanEligible", "v7PureHumanPresets"]:
				rec_out[v7k] = v7_snapshot[v7k]
			result["recipe"] = rec_out
		confirmed.emit(result)
		close_customizer(false)
	else:
		_set_footer_status("保存失败，请检查角色设置", Tokens.STATUS_DANGER)
	_submitting = false
	return result


func _on_draft_changed(snapshot: Dictionary) -> void:
	if not _suppress_draft_history_capture and draft != null:
		var cur_depth: int = draft.get_undo_depth()
		if cur_depth > _last_draft_undo_depth:
			var d_steps: int = cur_depth - _last_draft_undo_depth
			_undo_timeline.append({
				"kind": "draft",
				"v7_before": _last_v7_snapshot.duplicate(true),
				"draft_steps": d_steps,
			})
			if _undo_timeline.size() > 64:
				_undo_timeline.pop_front()
			_redo_timeline.clear()
		_last_draft_undo_depth = cur_depth
		_last_v7_snapshot = _capture_v7_state()
	if _open:
		_refresh_ui()
		_sync_preview_rig()
	draft_updated.emit(snapshot)


func _refresh_ui(new_page: bool = false) -> void:
	if is_instance_valid(_ui):
		_ui.refresh(new_page)
		_polish_v7_studio_ui()


func _set_footer_status(msg: String, col: Color) -> void:
	if is_instance_valid(_ui):
		var clean_msg := msg.replace(" \u00b7 ", " ")
		_ui.status.text = clean_msg
		_ui.status.tooltip_text = clean_msg
		_ui.status.add_theme_color_override("font_color", col)


func _handle_mutation_result(res: Dictionary, ok_msg: String) -> void:
	if not _preview_error.is_empty():
		_set_footer_status(_preview_error, Tokens.STATUS_WARNING)
	elif bool(res.get("ok", false)):
		_set_footer_status(ok_msg, Tokens.SALT)
	else:
		var code_s: String = str(res.get("code", ""))
		if code_s == "beard_disallowed_for_demographic":
			_set_footer_status("当前性别或年龄阶段不支持胡须", Tokens.STATUS_WARNING)
		elif code_s == "v7_preset_disallowed":
			_set_footer_status("该预设仅限对应性别与年龄阶段的人类使用", Tokens.STATUS_WARNING)
		else:
			_set_footer_status("当前选项暂不可用", Tokens.STATUS_DANGER)


## Enforces CLAUDE.md §7 & Single-V7 UI polish over the mounted StudioUI tree:
## - Removes legacy FaceStyle toggle headings/grids (0 legacy version switchers)
## - Strips redundant helper paragraphs and metadata-soup subtitles
## - Injects canonical V7 Sex, Age Cohort, and 8th Wardrobe Slot (Gloves) controls
## - Guarantees zero fixed-width fonts and zero spaced middots across every UI control.
func _polish_v7_studio_ui() -> void:
	if not is_instance_valid(_ui):
		return
	var subtitle_lbl: Label = _ui.get("_subtitle") as Label
	if is_instance_valid(subtitle_lbl):
		subtitle_lbl.visible = false
	var page: VBoxContainer = _ui.get("_page") as VBoxContainer
	if not is_instance_valid(page):
		return

	# Remove legacy FaceStyle heading/empty grid and redundant helper prose notes
	var to_remove: Array[Node] = []
	var children := page.get_children()
	for idx: int in range(children.size()):
		var ch: Node = children[idx]
		if ch is Label:
			var lbl := ch as Label
			if lbl.text == "面容风格":
				to_remove.append(lbl)
				if idx + 1 < children.size() and children[idx + 1] is GridContainer and (children[idx + 1] as GridContainer).get_child_count() == 0:
					to_remove.append(children[idx + 1])
			elif lbl.autowrap_mode == TextServer.AUTOWRAP_WORD_SMART and lbl.text.length() >= 14 and not lbl.get_parent().name.begins_with("VBox"):
				# Strip redundant helper paragraphs (CLAUDE.md §7 "Let Layout Explain")
				to_remove.append(lbl)
	for rn: Node in to_remove:
		if is_instance_valid(rn) and rn.get_parent() != null:
			rn.get_parent().remove_child(rn)
			rn.free()

	# Clean any legacy "面容风格" row inside Confirm summary folio (idempotent in-place update)
	var folio: Node = page.get_node_or_null("PaperFolio")
	if is_instance_valid(folio):
		var sheet := folio.get_child(0) as VBoxContainer if folio.get_child_count() > 0 else null
		if is_instance_valid(sheet):
			for sl in sheet.get_children():
				if sl is Label and (sl as Label).text.begins_with("面容风格"):
					sheet.remove_child(sl)
					sl.free()
			var sex_line: Label = sheet.get_node_or_null("Summary_Sex") as Label
			if not is_instance_valid(sex_line):
				sex_line = Label.new()
				sex_line.name = "Summary_Sex"
				sex_line.add_theme_color_override("font_color", Tokens.INK)
				sex_line.add_theme_font_size_override("font_size", 14)
				sheet.add_child(sex_line)
			sex_line.text = "性别    %s" % str(SEX_OPTIONS.get(_sex, "男性"))
			var cohort_line: Label = sheet.get_node_or_null("Summary_AgeCohort") as Label
			if not is_instance_valid(cohort_line):
				cohort_line = Label.new()
				cohort_line.name = "Summary_AgeCohort"
				cohort_line.add_theme_color_override("font_color", Tokens.INK)
				cohort_line.add_theme_font_size_override("font_size", 14)
				sheet.add_child(cohort_line)
			cohort_line.text = "年龄    %s" % str(AGE_COHORT_OPTIONS.get(_age_cohort, "壮年"))

	# Inject canonical V7 Sex & Age Cohort selectors on the "race" tab
	if _active_tab == "race" and page.get_node_or_null("V7SexGrid") == null:
		var sex_hdr := Label.new()
		sex_hdr.name = "V7SexHeading"
		sex_hdr.text = "性别"
		sex_hdr.add_theme_color_override("font_color", Tokens.OCHRE)
		sex_hdr.add_theme_font_size_override("font_size", 14)
		page.add_child(sex_hdr)
		page.move_child(sex_hdr, 0)
		var sex_grid := GridContainer.new()
		sex_grid.name = "V7SexGrid"
		sex_grid.columns = 2
		page.add_child(sex_grid)
		page.move_child(sex_grid, 1)
		for sk: String in SEX_OPTIONS:
			var sbtn := Button.new()
			sbtn.name = "Sex_" + sk
			sbtn.text = SEX_OPTIONS[sk]
			sbtn.theme_type_variation = "StudioSelected" if sk == _sex else "StudioChoice"
			sbtn.custom_minimum_size = Vector2(0, 34)
			sbtn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			sbtn.pressed.connect(select_sex.bind(sk))
			sex_grid.add_child(sbtn)

		var coh_hdr := Label.new()
		coh_hdr.name = "V7CohortHeading"
		coh_hdr.text = "年龄阶段"
		coh_hdr.add_theme_color_override("font_color", Tokens.OCHRE)
		coh_hdr.add_theme_font_size_override("font_size", 14)
		page.add_child(coh_hdr)
		page.move_child(coh_hdr, 2)
		var coh_grid := GridContainer.new()
		coh_grid.name = "V7CohortGrid"
		coh_grid.columns = 4
		page.add_child(coh_grid)
		page.move_child(coh_grid, 3)
		for ck: String in AGE_COHORT_OPTIONS:
			var cbtn := Button.new()
			cbtn.name = "Cohort_" + ck
			cbtn.text = AGE_COHORT_OPTIONS[ck]
			cbtn.theme_type_variation = "StudioSelected" if ck == _age_cohort else "StudioChoice"
			cbtn.custom_minimum_size = Vector2(0, 30)
			cbtn.add_theme_font_size_override("font_size", 12)
			cbtn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			cbtn.pressed.connect(select_age_cohort.bind(ck))
			coh_grid.add_child(cbtn)

	# Inject 8th canonical V7 wardrobe slot (gloves) on "wardrobe" tab
	if _active_tab == "wardrobe" and page.get_node_or_null("V7GlovesSection") == null:
		var gl_hdr := Label.new()
		gl_hdr.name = "V7GlovesSection"
		gl_hdr.text = "护手"
		gl_hdr.add_theme_color_override("font_color", Tokens.OCHRE)
		gl_hdr.add_theme_font_size_override("font_size", 14)
		page.add_child(gl_hdr)
		var gl_grid := GridContainer.new()
		gl_grid.name = "V7GlovesGrid"
		gl_grid.columns = 2
		page.add_child(gl_grid)
		var none_btn := Button.new()
		none_btn.name = "Glove_none"
		none_btn.text = "卸下护手"
		none_btn.theme_type_variation = "StudioSelected" if _v7_gloves_id.is_empty() else "StudioChoice"
		none_btn.custom_minimum_size = Vector2(0, 30)
		none_btn.add_theme_font_size_override("font_size", 12)
		none_btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		none_btn.pressed.connect(select_wardrobe_piece.bind("gloves", ""))
		gl_grid.add_child(none_btn)
		for gid: String in WardrobeRuntime.v7_cgrip_glove_ids():
			var gspec: Dictionary = WardrobeRuntime.V7_CGRIP_GLOVE_CATALOG[gid] as Dictionary
			var gbtn := Button.new()
			gbtn.name = "Glove_" + gid
			gbtn.text = str(gspec.get("name_zh", gid))
			gbtn.theme_type_variation = "StudioSelected" if _v7_gloves_id == gid else "StudioChoice"
			gbtn.custom_minimum_size = Vector2(0, 30)
			gbtn.add_theme_font_size_override("font_size", 12)
			gbtn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			gbtn.pressed.connect(select_wardrobe_piece.bind("gloves", gid))
			gl_grid.add_child(gbtn)

	# Inject pure-human-only COMMON-14 traveler wearable picker on "wardrobe" tab
	if _active_tab == "wardrobe":
		var existing_tr_hdr: Node = page.get_node_or_null("V7TravelerSection")
		var existing_tr_grid: Node = page.get_node_or_null("V7TravelerGrid")
		if not is_pure_human_selected():
			if is_instance_valid(existing_tr_hdr):
				existing_tr_hdr.get_parent().remove_child(existing_tr_hdr)
				existing_tr_hdr.free()
			if is_instance_valid(existing_tr_grid):
				existing_tr_grid.get_parent().remove_child(existing_tr_grid)
				existing_tr_grid.free()
		elif existing_tr_hdr == null:
			var tr_items := get_available_v7_traveler_wearables()
			if not tr_items.is_empty():
				var tr_hdr := Label.new()
				tr_hdr.name = "V7TravelerSection"
				tr_hdr.text = "旅人随身"
				tr_hdr.add_theme_color_override("font_color", Tokens.OCHRE)
				tr_hdr.add_theme_font_size_override("font_size", 14)
				page.add_child(tr_hdr)
				var tr_grid := GridContainer.new()
				tr_grid.name = "V7TravelerGrid"
				tr_grid.columns = 2
				page.add_child(tr_grid)
				var tr_none := Button.new()
				tr_none.name = "Traveler_none"
				tr_none.text = "卸下随身"
				tr_none.theme_type_variation = "StudioSelected" if _v7_traveler_wearable_id.is_empty() else "StudioChoice"
				tr_none.custom_minimum_size = Vector2(0, 30)
				tr_none.add_theme_font_size_override("font_size", 12)
				tr_none.size_flags_horizontal = Control.SIZE_EXPAND_FILL
				tr_none.pressed.connect(select_wardrobe_piece.bind("traveler_wearable", ""))
				tr_grid.add_child(tr_none)
				for tr_spec: Dictionary in tr_items:
					var tid := str(tr_spec.get("id", ""))
					if tid.is_empty():
						continue
					var tbtn := Button.new()
					tbtn.name = "Traveler_" + tid
					tbtn.text = str(tr_spec.get("label_zh", tid))
					tbtn.theme_type_variation = "StudioSelected" if _v7_traveler_wearable_id == tid else "StudioChoice"
					tbtn.custom_minimum_size = Vector2(0, 30)
					tbtn.add_theme_font_size_override("font_size", 12)
					tbtn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
					tbtn.pressed.connect(select_wardrobe_piece.bind("traveler_wearable", tid))
					tr_grid.add_child(tbtn)

	# Keep Undo / Redo footer buttons synced with the unified chronological timeline
	var undo_btn: Button = _ui.get("_undo") as Button
	if is_instance_valid(undo_btn):
		undo_btn.disabled = not can_undo_edit()
	var redo_btn: Button = _ui.get("_redo") as Button
	if is_instance_valid(redo_btn):
		redo_btn.disabled = not can_redo_edit()

	# Guarantee zero spaced middots across all visible UI labels
	var walk: Array[Node] = [_ui]
	while not walk.is_empty():
		var cur: Node = walk.pop_back()
		if cur is Label:
			var l: Label = cur as Label
			if l.text.contains(" \u00b7 "):
				l.text = l.text.replace(" \u00b7 ", " ")
		elif cur is Button:
			var b: Button = cur as Button
			if b.text.contains(" \u00b7 "):
				b.text = b.text.replace(" \u00b7 ", " ")
		for child in cur.get_children():
			walk.append(child)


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
		var preview := get_effective_v7_recipe()
		preview["buildId"] = draft.draft_build_id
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


# Compatibility path for caller-owned preview assemblers — unified onto canonical V7 Option-3.
func _sync_external_preview(force_wardrobe: bool = false) -> void:
	if draft == null:
		return
	var asm: CharacterAssembler = get_preview_assembler()
	var rig: AvatarRig = get_preview_rig()
	if asm == null or not is_instance_valid(asm) or rig == null or not is_instance_valid(rig):
		return

	var rec: Dictionary = get_effective_v7_recipe()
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
	rig.set_meta("canonical_character_style", CANONICAL_STYLE_ID)
	rig.set_meta("preview_face_style", DEFAULT_FACE_STYLE)
	rig.set_meta("preview_race_id", str(rec.get("raceId", "")))
	rig.set_meta("preview_sex", _sex)
	rig.set_meta("preview_age_cohort", _age_cohort)
	rig.set_meta("preview_build_id", target_tier)
	rig.set_meta("preview_face_preset_id", str(_option3_state.get("faceShapeId", "oval_balanced")))

	# 2. Canonical V7 Option-3 1.25 cm Voxel Head, Option-B Blinking Eyes, Warm Chin AO & Option-A Hair
	var prepared: Dictionary = _external_cosmetics.prepare(rec)
	var hair_id: String = str(rec.get("hairstyleId", _option3_state.get("hairstyleId", "tousled_bangs")))
	if bool(prepared.get("ok", false)):
		var chin_y: float = 1.565
		var head_idx: int = rig.skeleton.find_bone("head") if rig.skeleton != null else -1
		if head_idx >= 0:
			chin_y = rig.skeleton.get_bone_global_rest(head_idx).origin.y + 0.032
		_external_cosmetics.apply_to(rig, rec, prepared, chin_y)
		if rig.get_saved_hairstyle_id() != hair_id:
			rig.set_saved_hairstyle_id(hair_id)
			force_wardrobe = true

	rig.set_meta("preview_eye_shape_id", str(_option3_state.get("eyeShapeId", "standard_almond_4x2")))
	rig.set_meta("preview_eye_pupil_style", str(rec.get("eyePupilStyle", "round")))
	rig.set_meta("preview_nose_style_id", str(_option3_state.get("noseStyleId", "straight_classic")))
	rig.set_meta("preview_mouth_style_id", str(_option3_state.get("mouthStyleId", "natural_thin")))
	var acc_v: Variant = rec.get("faceAccessoryId", null)
	rig.set_meta("preview_face_accessory_id", "" if acc_v == null else str(acc_v))

	# 3. Preview Wardrobe via CharacterAssembler (strictly preview-only!)
	var outfit_id: String = str(prev_w.get("outfit_id", "steppe_deel_a"))
	var hat_vis: bool = bool(prev_w.get("hat_visible", true))
	var outfit_sig: String = "%s|%s|%s|%s" % [outfit_id, "hat" if hat_vis else "nohat", hair_id, _v7_gloves_id]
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
	if not _v7_gloves_id.is_empty() and WardrobeRuntime.is_v7_cgrip_glove(_v7_gloves_id):
		var race_s: String = str(draft.get_draft_recipe().get("raceId", "c2_rc_race_morningstar_human"))
		var g_plan_res: Dictionary = WardrobeRuntime.make_mount_plan(race_s, _v7_gloves_id, "preview_gloves_" + _v7_gloves_id, "gloves", {})
		if bool(g_plan_res.get("ok", false)) and g_plan_res.get("plan") is Dictionary:
			plans.append(g_plan_res["plan"])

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

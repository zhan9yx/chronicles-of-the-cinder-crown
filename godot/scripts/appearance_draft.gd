class_name AppearanceDraftController
extends RefCounted

## WP-AC27: Stateful, non-destructive Player Character Creator draft controller.
## Mirrors Rust `character_v2::appearance::AppearanceDraft` & `AppearanceRecipeV2`
## semantics with fail-closed validation against `data/characters/*.json`:
## - Tracks `committed_recipe` vs live `draft_recipe` across all customization axes:
##   race (17), body build (petite/standard/stout/tall), height (0.88..1.14),
##   body morphs (shoulder/waist/hip/muscle), face shape (6 presets), hairstyle (7+ presets),
##   eyebrow (5 presets), beard (5 presets + none), racial ears/horns (8 presets + none),
##   tattoo/scar (6 presets + none), skin/hair/eye iris colors, and preview-only wardrobe
##   (Plan A Deel / Plan B Falconer / hat on-off / dye palette).
## - Provides multi-step Undo / Redo, Reset to racial default, bit-exact Cancel
##   (zero committed state mutation), and atomic Confirm via
##   `SeedSubsystemHub.update_character_appearance(...)`.
## - Preview wardrobe is strictly cosmetic trial state and NEVER grants unowned items.

signal draft_changed(snapshot: Dictionary)
signal committed(receipt: Dictionary)
signal cancelled(restored_recipe: Dictionary)

const Wardrobe = preload("res://scripts/seed_wardrobe_runtime.gd")
const ORIGINS := {"harbor": "自由港水手", "pilgrim": "晨星朝圣者", "caravan": "商队护卫"}
const VOICES := {"warm": "温润", "bright": "清亮", "deep": "低沉"}
const SLOTS := {
	"headwear_hat": "头饰", "face_accessory": "面饰", "upper_outfit": "上衣",
	"lower_outfit": "下装", "waist_ornament": "腰饰", "cloak_backpiece": "披风", "footwear_shoes": "鞋靴",
}
const MIRROR_FIELDS := [
	"facePresetId", "faceStyle", "eyeShapeId", "eyePupilStyle", "noseStyleId", "mouthStyleId",
	"hairstyleId", "eyebrowId", "beardId", "faceAccessoryId",
	"skinToneHex", "hairColorHex", "eyeIrisHex", "eyebrowColorHex", "beardColorHex",
	"tattooScarId", "marks", "paletteIds", "paletteChannels",
]
const MIRROR_PALETTES := {
	"paletteIds": ["skin", "hair", "iris", "brow"],
	"paletteChannels": ["skin_base", "skin_warm", "skin_shadow", "hair_base", "hair_highlight",
		"iris_dark", "iris_bright", "brow", "beard", "tattoo", "scar"],
}
const SCHEMA_VERSION: int = 2
const CANONICAL_RIG_VERSION: String = "avatar20_face5_v2"
const MAX_SAFE_SEED_INTEGER: int = 9007199254740991
const HEIGHT_PERMILLE_MIN: int = 880
const HEIGHT_PERMILLE_MAX: int = 1140
const BODY_MORPH_MIN: int = 750
const BODY_MORPH_MAX: int = 1350
const HEIGHT_CM_MIN: int = 80
const HEIGHT_CM_MAX: int = 260
const MAX_UNDO_HISTORY: int = 64

const CANONICAL_PALETTE_CHANNELS_15: Array[String] = [
	"skin_base",
	"skin_warm",
	"skin_shadow",
	"hair_base",
	"hair_highlight",
	"iris_dark",
	"iris_bright",
	"brow",
	"beard",
	"tattoo",
	"scar",
	"fabric_primary",
	"fabric_trim",
	"leather",
	"metal",
]

const ALLOWED_ANCHORS_13: Array[String] = [
	"head.scalp",
	"head.beard",
	"head.ear.L",
	"head.ear.R",
	"head.horn.L",
	"head.horn.R",
	"face.cheek.L",
	"face.cheek.R",
	"head.crown",
	"head.face",
	"back.high",
	"back.low",
	"pelvis",
]

const ALLOWED_EYE_PUPIL_STYLES: Array[String] = [
	"round",
	"vertical_slit",
	"horizontal_rect",
	"glowing_core",
]

const EYE_PUPIL_LABELS_ZH: Dictionary = {
	"round": "圆瞳",
	"vertical_slit": "竖瞳",
	"horizontal_rect": "横瞳",
	"glowing_core": "辉瞳",
}

const DEFAULT_FACE_STYLE: String = "sculpted_c3"
const ALLOWED_FACE_STYLES: Array[String] = [
	"sculpted_c3",
	"planar_noir",
]
const FACE_STYLE_LABELS_ZH: Dictionary = {
	"sculpted_c3": "精雕 C3",
	"planar_noir": "平面冷峻 A",
}

const DEFAULT_EYE_SHAPE_ID: String = "almond_neutral_01"
const DEFAULT_NOSE_STYLE_ID: String = "straight_classic_01"
const DEFAULT_MOUTH_STYLE_ID: String = "balanced_neutral_01"

const ALLOWED_EYE_SHAPE_IDS: Array[String] = [
	"almond_neutral_01",
	"phoenix_upturned_02",
	"deep_hooded_03",
	"wide_bright_04",
	"narrow_hawk_05",
	"soft_droop_06",
]

const ALLOWED_NOSE_STYLE_IDS: Array[String] = [
	"straight_classic_01",
	"aquiline_bridge_02",
	"broad_hearth_03",
	"upturned_button_04",
	"long_refined_05",
	"veteran_ridge_06",
]

const ALLOWED_MOUTH_STYLE_IDS: Array[String] = [
	"balanced_neutral_01",
	"full_warm_02",
	"firm_stern_03",
	"slight_smirk_04",
	"fanged_orcish_05",
	"delicate_bow_06",
]

const ALLOWED_FACE_ACCESSORY_IDS: Array[String] = [
	"acc_monocle_brass_01",
	"acc_eyepatch_left_01",
	"acc_tinker_goggles_01",
	"acc_forehead_chain_01",
	"acc_iron_halfmask_01",
	"acc_scholar_spectacles_01",
]

const MYCONID_RACE_ID: String = "c2_rc_race_sporelight_myconid_kin"
const MYCONID_DEFAULT_CAP_ID: String = "myconid_spore_cap_01"
const MYCONID_DEFAULT_HAIR_SLUG: String = "shaved_close_07"

const BUILD_ORDER: Array[String] = ["petite", "standard", "stout", "tall"]

const BUILD_LABELS_ZH: Dictionary = {
	"petite": "娇小",
	"standard": "标准",
	"stout": "健壮",
	"tall": "高挑",
}

const RACE_LABELS_ZH: Dictionary = {
	"c2_rc_race_steppe_nomad_human": "草原游牧人类",
	"c2_rc_race_morningstar_human": "晨星人类",
	"c2_rc_race_wood_elf": "林地精灵",
	"c2_rc_race_astral_high_elf": "星穹高精灵",
	"c2_rc_race_underdark_drow": "幽暗卓尔",
	"c2_rc_race_copperanvil_shield_dwarf": "铜砧盾矮人",
	"c2_rc_race_deepforge_gold_dwarf": "深炉金矮人",
	"c2_rc_race_rivervale_lightfoot_halfling": "河谷轻足半身人",
	"c2_rc_race_clockwork_rock_gnome": "发条岩侏儒",
	"c2_rc_race_diplomat_half_elf": "使节半精灵",
	"c2_rc_race_ironthorn_half_orc": "铁棘半兽人",
	"c2_rc_race_dawn_aasimar": "黎明阿斯莫",
	"c2_rc_race_cinder_tiefling": "余烬提夫林",
	"c2_rc_race_ancient_dragonborn": "古裔龙人",
	"c2_rc_race_frostspine_goliath": "霜脊歌利亚",
	"c2_rc_race_astral_bladekin": "星刃眷族",
	"c2_rc_race_sporelight_myconid_kin": "孢光菌裔",
}

const DYE_PALETTE_LABELS_ZH: Dictionary = {
	"steppe_blue": "草原天青",
	"steppe_umber": "草原赭棕",
	"steppe_crimson": "金帐朱红",
	"steppe_jade": "碧玉青衫",
	"steppe_ochre": "大漠暖赭",
	"freeport_harbor_navy": "灰帆海蓝",
	"freeport_salt_canvas": "海盐帆布",
	"freeport_copper_rust": "铜砧铁锈",
	"freeport_gilded_teal": "鎏金深青",
	"freeport_merchant_burgundy": "商行酒红",
	"morningstar_cobalt": "晨星钴蓝",
	"emerald_moss_green": "翡翠苔绿",
}

const SKIN_PALETTE_LABELS_ZH: Dictionary = {
	"skin_porcelain_01": "瓷白",
	"skin_ivory_02": "象牙",
	"skin_peach_03": "暖桃",
	"skin_warm_ochre_04": "暖赭",
	"skin_olive_05": "橄榄",
	"skin_sun_tanned_06": "日晒麦色",
	"skin_steppe_bronze_07": "草原古铜",
	"skin_amber_08": "琥珀棕",
	"skin_caramel_09": "焦糖棕",
	"skin_chestnut_10": "深栗",
	"skin_umber_11": "浓赭",
	"skin_deep_ebony_12": "乌檀",
	"skin_sea_weathered_13": "海风古铜",
	"skin_frost_rosy_14": "寒地红润",
	"skin_sylvan_bark_01": "林木浅褐",
	"skin_starlight_alabaster_02": "星辉雪白",
	"skin_drow_slate_01": "卓尔石青",
	"skin_drow_obsidian_02": "卓尔黑曜",
	"skin_drow_ashviolet_03": "卓尔灰紫",
	"skin_orc_sage_01": "鼠尾草绿",
	"skin_orc_moss_02": "苔藓深绿",
	"skin_orc_slate_olive_03": "灰橄榄",
	"skin_orc_bark_04": "粗皮褐绿",
	"skin_aasimar_dawn_01": "晨曦柔白",
	"skin_aasimar_goldlight_02": "金辉暖肌",
	"skin_tiefling_cinder_01": "余烬绯红",
	"skin_tiefling_burgundy_02": "暗红酒色",
	"skin_tiefling_ash_ochre_03": "灰烬赤赭",
	"skin_dragon_bronze_01": "青铜龙鳞",
	"skin_dragon_copper_02": "赤铜龙鳞",
	"skin_dragon_silver_03": "银霜龙鳞",
	"skin_goliath_granite_01": "花岗岩灰",
	"skin_goliath_slate_02": "深板岩灰",
	"skin_goliath_froststone_03": "霜石浅灰",
	"skin_astral_olive_01": "星辉青金",
	"skin_astral_gilt_02": "星穹鎏金",
	"skin_myconid_pearl_01": "孢珠冷白",
	"skin_myconid_lichen_02": "苔衣浅青",
}

const HAIR_PALETTE_LABELS_ZH: Dictionary = {
	"hair_raven_black": "鸦羽墨黑",
	"hair_charcoal_umber": "炭褐深黑",
	"hair_espresso_brown": "浓棕",
	"hair_chestnut_warm": "暖栗棕",
	"hair_walnut_brown": "胡桃棕",
	"hair_hazelnut": "榛果褐",
	"hair_copper_auburn": "赤铜红褐",
	"hair_russet_red": "铁锈暗红",
	"hair_ginger_amber": "琥珀姜红",
	"hair_honey_blonde": "蜜金",
	"hair_wheat_flaxen": "麦穗淡金",
	"hair_ash_blonde": "亚麻灰金",
	"hair_silver_streaked": "银霜灰",
	"hair_iron_grey": "铁灰",
	"hair_snow_white": "霜雪白",
	"hair_sunbleached_tan": "日晒浅褐",
	"hair_sylvan_moss": "林苔青绿",
	"hair_starlight_silver": "星辉银白",
	"hair_aasimar_sun_gold": "日冕圣金",
	"hair_dragon_crest_bronze": "青铜冠脊",
	"hair_dragon_crest_iron": "黑铁冠脊",
	"hair_dragon_crest_copper": "赤铜冠脊",
	"hair_myconid_teal_cap": "青碧菌冠",
	"hair_myconid_amber_cap": "琥珀菌冠",
	"hair_myconid_violet_cap": "暮紫菌冠",
}

const IRIS_PALETTE_LABELS_ZH: Dictionary = {
	"iris_deep_amber": "深琥珀",
	"iris_golden_hazel": "金榛色",
	"iris_chestnut_brown": "暖栗棕",
	"iris_warm_umber": "深赭褐",
	"iris_harbor_blue": "灰帆海蓝",
	"iris_cerulean_sky": "晴空蔚蓝",
	"iris_storm_grey": "风暴灰蓝",
	"iris_seafoam_teal": "海沫碧青",
	"iris_emerald_green": "翡翠翠绿",
	"iris_moss_olive": "苔藓橄榄",
	"iris_copper_gold": "熔铜金瞳",
	"iris_violet_dusk": "暮色紫罗兰",
	"iris_crimson_drow": "绯红深瞳",
	"iris_solar_gold": "烈日金辉",
	"iris_frost_ice": "寒霜冰蓝",
	"iris_biolum_cyan": "幽光青碧",
}

# Loaded JSON catalogs
var body_profiles: Dictionary = {}
var face_profiles: Dictionary = {}
var palette_sets: Dictionary = {}
var steppe_outfits: Dictionary = {}
var cultural_wardrobes: Dictionary = {}
var catalogs_loaded: bool = false

# Indexed lookup tables built from JSON catalogs
var _race_profiles: Dictionary = {}
var _builds: Dictionary = {}
var _face_presets: Dictionary = {}
var _eye_shapes: Dictionary = {}
var _nose_styles: Dictionary = {}
var _mouth_styles: Dictionary = {}
var _face_accessories: Dictionary = {}
var _hairstyles: Dictionary = {}
var _eyebrows: Dictionary = {}
var _beards: Dictionary = {}
var _ear_horns: Dictionary = {}
var _tattoo_scars: Dictionary = {}
var _extra_valid_face_ids: Dictionary = {}
var _extra_valid_hair_ids: Dictionary = {}
var _extra_valid_brow_ids: Dictionary = {}
var _extra_valid_beard_ids: Dictionary = {}
var _extra_valid_mark_ids: Dictionary = {}
var _skin_palettes_by_id: Dictionary = {}
var _skin_palettes_by_hex: Dictionary = {}
var _hair_palettes_by_id: Dictionary = {}
var _hair_palettes_by_hex: Dictionary = {}
var _iris_palettes_by_id: Dictionary = {}
var _iris_palettes_by_hex: Dictionary = {}
var _dye_palettes_by_id: Dictionary = {}
var _mark_palettes_by_id: Dictionary = {}

# Authoritative vs draft state
var actor_id: String = "player_hero"
var committed_revision: int = 1
var committed_recipe: Dictionary = {}
var draft_recipe: Dictionary = {}
var committed_build_id: String = "standard"
var draft_build_id: String = "standard"
var committed_preview_wardrobe: Dictionary = {}
var preview_wardrobe: Dictionary = {}

var _undo_stack: Array[Dictionary] = []
var _redo_stack: Array[Dictionary] = []
var _commit_seq: int = 0
var mirror_mode := false
var _drag_checkpoint_pending := false
var _dragging := false


func _init() -> void:
	load_catalogs()
	var default_rec: Dictionary = build_default_recipe_for_race("c2_rc_race_steppe_nomad_human", "player_hero", 1)
	begin_from_recipe(default_rec, 1)


func load_catalogs(base_dir: String = "") -> Dictionary:
	body_profiles = _load_json_catalog("body_profiles.json", base_dir)
	face_profiles = _load_json_catalog("face_profiles.json", base_dir)
	palette_sets = _load_json_catalog("palette_sets.json", base_dir)
	steppe_outfits = _load_json_catalog("steppe_outfits.json", base_dir)
	cultural_wardrobes = _load_json_catalog("cultural_wardrobes.json", base_dir)

	_rebuild_catalog_indices()
	catalogs_loaded = (
		not _race_profiles.is_empty()
		and not _builds.is_empty()
		and not _face_presets.is_empty()
		and not _hairstyles.is_empty()
		and not _eyebrows.is_empty()
		and not _beards.is_empty()
		and not _ear_horns.is_empty()
		and not _tattoo_scars.is_empty()
		and not _skin_palettes_by_id.is_empty()
		and not _hair_palettes_by_id.is_empty()
		and not _iris_palettes_by_id.is_empty()
	)
	return get_catalog_summary()


func get_catalog_summary() -> Dictionary:
	return {
		"loaded": catalogs_loaded,
		"race_count": _race_profiles.size(),
		"build_count": _builds.size(),
		"face_preset_count": _face_presets.size(),
		"face_style_count": ALLOWED_FACE_STYLES.size(),
		"eye_shape_count": _eye_shapes.size(),
		"eye_pupil_count": ALLOWED_EYE_PUPIL_STYLES.size(),
		"nose_style_count": _nose_styles.size(),
		"mouth_style_count": _mouth_styles.size(),
		"face_accessory_count": _face_accessories.size(),
		"hairstyle_count": _hairstyles.size(),
		"eyebrow_count": _eyebrows.size(),
		"beard_count": _beards.size(),
		"ear_horn_count": _ear_horns.size(),
		"tattoo_scar_count": _tattoo_scars.size(),
		"skin_palette_count": _skin_palettes_by_id.size(),
		"hair_palette_count": _hair_palettes_by_id.size(),
		"iris_palette_count": _iris_palettes_by_id.size(),
		"dye_palette_count": _dye_palettes_by_id.size(),
		"steppe_outfit_count": (steppe_outfits.get("outfitPresets", {}) as Dictionary).size(),
		"cultural_outfit_count": (cultural_wardrobes.get("outfitDefinitions", []) as Array).size(),
	}


# ============================================================================
# Lifecycle: Begin / Undo / Redo / Reset / Cancel / Commit
# ============================================================================

func begin_from_hub(hub: Node, p_actor_id: String = "player_hero", preview_opts: Dictionary = {}) -> Dictionary:
	if hub == null or not is_instance_valid(hub) or not hub.has_method("get_character_appearance"):
		return {
			"ok": false,
			"code": "hub_unavailable",
			"error": "SeedSubsystemHub does not expose get_character_appearance",
		}
	var resp_v: Variant = hub.call("get_character_appearance", p_actor_id)
	if not (resp_v is Dictionary):
		return {"ok": false, "code": "invalid_hub_response", "error": "Unexpected hub response"}
	var resp: Dictionary = resp_v as Dictionary
	if not bool(resp.get("ok", false)):
		return resp
	var rec: Dictionary = resp.get("recipe", {}) as Dictionary
	var rev: int = maxi(1, int(resp.get("appearance_revision", rec.get("revision", 1))))
	return begin_from_recipe(rec, rev, preview_opts)


func begin_from_recipe(
	recipe: Dictionary,
	revision: int = -1,
	preview_opts: Dictionary = {}
) -> Dictionary:
	var norm: Dictionary = _normalize_recipe_dict(recipe)
	var val_res: Dictionary = validate_recipe(norm)
	if not bool(val_res.get("ok", false)):
		return val_res

	actor_id = str(norm.get("actorId", "player_hero"))
	committed_revision = revision if revision >= 1 else maxi(1, int(norm.get("revision", 1)))
	norm["revision"] = committed_revision

	committed_recipe = norm.duplicate(true)
	draft_recipe = norm.duplicate(true)

	committed_build_id = _infer_build_id_from_recipe(committed_recipe)
	draft_build_id = committed_build_id

	var default_preview: Dictionary = _default_preview_wardrobe_for_race(str(norm.get("raceId", "")))
	for k: Variant in preview_opts.keys():
		default_preview[str(k)] = preview_opts[k]
	default_preview["preview_only"] = true
	committed_preview_wardrobe = default_preview.duplicate(true)
	preview_wardrobe = default_preview.duplicate(true)

	end_slider_edit()
	_undo_stack.clear()
	_redo_stack.clear()

	draft_changed.emit(get_snapshot())
	return {
		"ok": true,
		"actor_id": actor_id,
		"revision": committed_revision,
		"recipe": draft_recipe.duplicate(true),
		"build_id": draft_build_id,
		"preview_wardrobe": preview_wardrobe.duplicate(true),
	}


func can_undo() -> bool:
	return not _undo_stack.is_empty()


func can_redo() -> bool:
	return not _redo_stack.is_empty()


func get_undo_depth() -> int:
	return _undo_stack.size()


func get_redo_depth() -> int:
	return _redo_stack.size()


func is_dirty() -> bool:
	return is_appearance_dirty() or is_preview_dirty()


func is_appearance_dirty() -> bool:
	return JSON.stringify(draft_recipe) != JSON.stringify(committed_recipe)


func is_preview_dirty() -> bool:
	return JSON.stringify(preview_wardrobe) != JSON.stringify(committed_preview_wardrobe)


func undo() -> Dictionary:
	if _undo_stack.is_empty():
		return {"ok": false, "code": "undo_empty", "error": "Nothing to undo"}
	_redo_stack.append(_capture_draft_frame())
	var prev_frame: Dictionary = _undo_stack.pop_back() as Dictionary
	_restore_draft_frame(prev_frame)
	draft_changed.emit(get_snapshot())
	return {
		"ok": true,
		"undo_depth": _undo_stack.size(),
		"redo_depth": _redo_stack.size(),
		"recipe": draft_recipe.duplicate(true),
	}


func redo() -> Dictionary:
	if _redo_stack.is_empty():
		return {"ok": false, "code": "redo_empty", "error": "Nothing to redo"}
	_undo_stack.append(_capture_draft_frame())
	var next_frame: Dictionary = _redo_stack.pop_back() as Dictionary
	_restore_draft_frame(next_frame)
	draft_changed.emit(get_snapshot())
	return {
		"ok": true,
		"undo_depth": _undo_stack.size(),
		"redo_depth": _redo_stack.size(),
		"recipe": draft_recipe.duplicate(true),
	}


func reset_to_default() -> Dictionary:
	if mirror_mode:
		return _commit_draft_mutation(get_committed_recipe(), committed_build_id, committed_preview_wardrobe.duplicate(true), "reset", "mirror")
	var cur_race: String = str(draft_recipe.get("raceId", "c2_rc_race_steppe_nomad_human"))
	if not _race_profiles.has(cur_race):
		cur_race = "c2_rc_race_steppe_nomad_human"
	var fresh: Dictionary = build_default_recipe_for_race(cur_race, actor_id, committed_revision)
	for key in ["originId", "voiceId"]:
		if draft_recipe.has(key):
			fresh[key] = draft_recipe[key]
	fresh["culturalWardrobeSeed"] = int(draft_recipe.get("culturalWardrobeSeed", fresh.get("culturalWardrobeSeed", 20261221)))
	var val_res: Dictionary = validate_recipe(fresh)
	if not bool(val_res.get("ok", false)):
		return val_res

	_push_undo_checkpoint()
	draft_recipe = fresh
	draft_build_id = _infer_build_id_from_recipe(draft_recipe)
	preview_wardrobe = _default_preview_wardrobe_for_race(cur_race)
	draft_changed.emit(get_snapshot())
	return {
		"ok": true,
		"race_id": cur_race,
		"recipe": draft_recipe.duplicate(true),
		"build_id": draft_build_id,
		"preview_wardrobe": preview_wardrobe.duplicate(true),
	}


func cancel() -> Dictionary:
	draft_recipe = committed_recipe.duplicate(true)
	draft_build_id = committed_build_id
	preview_wardrobe = committed_preview_wardrobe.duplicate(true)
	_undo_stack.clear()
	_redo_stack.clear()
	cancelled.emit(committed_recipe.duplicate(true))
	draft_changed.emit(get_snapshot())
	return {
		"ok": true,
		"actor_id": actor_id,
		"revision": committed_revision,
		"recipe": draft_recipe.duplicate(true),
		"committed_mutated": false,
	}


## Atomically commits `draft_recipe` into `SeedSubsystemHub.update_character_appearance(...)`.
## Preview-only wardrobe state is NEVER committed as owned inventory or equipment.
## Only updates `committed_recipe` and `committed_revision` when `res.ok == true`.
func commit(hub: Node, cmd_id: String = "") -> Dictionary:
	if not mirror_identity_intact():
		return _reject("mirror_locked", "魔镜只能修改外貌")
	var candidate: Dictionary = _normalize_recipe_dict(get_commit_recipe())
	var val_res: Dictionary = validate_recipe(candidate)
	if not bool(val_res.get("ok", false)):
		return val_res

	if hub == null or not is_instance_valid(hub) or not hub.has_method("update_character_appearance"):
		return {
			"ok": false,
			"code": "hub_unavailable",
			"error": "SeedSubsystemHub does not expose update_character_appearance",
		}

	var eff_cmd_id: String = cmd_id.strip_edges()
	if eff_cmd_id.is_empty():
		_commit_seq += 1
		eff_cmd_id = "cmd_customizer_%s_r%d_%d" % [actor_id, committed_revision, _commit_seq]

	var edit_payload: Dictionary = {
		"op": "replace_recipe",
		"expected_revision": committed_revision,
		"recipe": _sanitize_recipe_for_rust(candidate),
	}

	var res_v: Variant = hub.call("update_character_appearance", eff_cmd_id, actor_id, edit_payload)
	if not (res_v is Dictionary):
		return {
			"ok": false,
			"code": "invalid_hub_response",
			"error": "update_character_appearance returned non-Dictionary",
		}
	var res: Dictionary = res_v as Dictionary
	if not bool(res.get("ok", false)):
		# Fail-closed: committed_recipe and committed_revision MUST remain untouched!
		return res

	var next_rev: int = int(res.get("committed_revision", committed_revision + 1))
	committed_revision = maxi(committed_revision, next_rev)

	# Sync bit-exact committed recipe from authoritative hub view if readable
	var synced_recipe: Dictionary = candidate.duplicate(true)
	synced_recipe["revision"] = committed_revision
	if hub.has_method("get_character_appearance"):
		var view_v: Variant = hub.call("get_character_appearance", actor_id)
		if view_v is Dictionary and bool((view_v as Dictionary).get("ok", false)):
			var view_dict: Dictionary = view_v as Dictionary
			var auth_rec: Variant = view_dict.get("recipe", null)
			if auth_rec is Dictionary and not (auth_rec as Dictionary).is_empty():
				synced_recipe = _normalize_recipe_dict(auth_rec as Dictionary)
				synced_recipe["revision"] = int(view_dict.get("appearance_revision", committed_revision))
				committed_revision = int(synced_recipe["revision"])

	committed_recipe = synced_recipe.duplicate(true)
	draft_recipe = synced_recipe.duplicate(true)
	committed_build_id = draft_build_id
	committed_preview_wardrobe = preview_wardrobe.duplicate(true)
	_undo_stack.clear()
	_redo_stack.clear()

	var out: Dictionary = res.duplicate(true)
	out["committed_revision"] = committed_revision
	out["recipe"] = committed_recipe.duplicate(true)
	out["preview_only_wardrobe"] = preview_wardrobe.duplicate(true)
	out["granted_unowned_items"] = 0

	committed.emit(out)
	draft_changed.emit(get_snapshot())
	return out


# ============================================================================
# Validated Fail-Closed Axis Mutators
# ============================================================================

func begin_slider_edit() -> void:
	_dragging = true
	_drag_checkpoint_pending = true


func end_slider_edit(_changed: bool = false) -> void:
	_dragging = false
	_drag_checkpoint_pending = false


func mirror_identity_intact(candidate: Dictionary = {}) -> bool:
	if not mirror_mode:
		return true
	var identity := get_committed_recipe()
	var proposed := get_draft_recipe() if candidate.is_empty() else candidate.duplicate(true)
	for key in MIRROR_FIELDS:
		if MIRROR_PALETTES.has(key):
			for record: Dictionary in [identity, proposed]:
				var palette: Variant = record.get(key)
				if palette != null and not palette is Dictionary:
					return false
				if palette is Dictionary:
					for channel in MIRROR_PALETTES[key]:
						palette.erase(channel)
					if not palette.is_empty():
						continue
				record.erase(key)
			continue
		identity.erase(key)
		proposed.erase(key)
	return identity == proposed


func set_background(axis: String, value: String) -> Dictionary:
	if not ((axis == "originId" and ORIGINS.has(value)) or (axis == "voiceId" and VOICES.has(value))):
		return _reject("invalid_background", "未知出身或声线")
	var next := get_draft_recipe()
	next[axis] = value
	return _commit_draft_mutation(next, draft_build_id, get_preview_wardrobe(), axis, value)


func get_studio_wardrobe() -> Dictionary:
	# Mirror fittings remain outside the saved recipe, including when the last piece is removed.
	if mirror_mode and preview_wardrobe.has("fitting"):
		return preview_wardrobe.fitting.duplicate(true)
	return draft_recipe.get("wardrobe", {}).duplicate(true)


func studio_body_profile() -> Dictionary:
	var body: Dictionary = draft_recipe.bodyProfile.duplicate()
	body.heightScale = draft_recipe.heightScale
	return body


func get_commit_recipe() -> Dictionary:
	var result := get_draft_recipe()
	result.erase("wardrobe")
	if committed_recipe.has("wardrobe"):
		result["wardrobe"] = committed_recipe.wardrobe.duplicate(true)
	return result


func set_studio_piece(slot: String, asset_id: String) -> Dictionary:
	if not SLOTS.has(slot):
		return _reject("invalid_slot", "未知穿戴位置")
	var pieces := get_studio_wardrobe()
	if asset_id.is_empty():
		pieces.erase(slot)
	else:
		pieces[slot] = {"asset_id": asset_id, "primary_dye": "", "secondary_dye": ""}
		var fit := Wardrobe.validate_outfit(draft_recipe, pieces)
		if not fit.ok:
			if fit.reason == "wardrobe_layer_intersection":
				return _reject(fit.reason, "这件服饰会与已选服饰重叠，请先卸下冲突的部件")
			return _reject(fit.reason, "这件服饰不适合当前角色")
	return _change_wardrobe(pieces, slot)


func set_studio_dye(slot: String, channel: String, color: String) -> Dictionary:
	var pieces := get_studio_wardrobe()
	if not pieces.has(slot) or not channel in ["primary_dye", "secondary_dye"] or (not color.is_empty() and not is_valid_hex_color(color)):
		return _reject("invalid_dye", "请先选择服饰和有效染色")
	var fit := Wardrobe.inspect_fit(draft_recipe.raceId, pieces[slot].asset_id, slot, studio_body_profile())
	if not fit.ok or not fit.dye_channels.values().has(channel):
		return _reject("unsupported_dye", "这件服饰不支持该染色部位")
	pieces[slot][channel] = color.to_lower()
	return _change_wardrobe(pieces, slot)


func _change_wardrobe(pieces: Dictionary, slot: String) -> Dictionary:
	var next := get_draft_recipe()
	var preview := get_preview_wardrobe()
	if mirror_mode:
		preview["fitting"] = pieces
	else:
		next["wardrobe"] = pieces
	return _commit_draft_mutation(next, draft_build_id, preview, "wardrobe", slot)


func randomize_cosmetics() -> Dictionary:
	# A single validated frame makes the entire roll undoable with one click.
	var next := get_draft_recipe()
	var is_myconid := str(next.get("raceId", "")) == MYCONID_RACE_ID
	for key in ["facePresetId", "eyeShapeId", "noseStyleId", "mouthStyleId", "hairstyleId", "eyebrowId"]:
		if key == "hairstyleId" and is_myconid:
			next[key] = MYCONID_DEFAULT_HAIR_SLUG
			continue
		var pool: Dictionary = {
			"facePresetId": _face_presets,
			"eyeShapeId": _eye_shapes,
			"noseStyleId": _nose_styles,
			"mouthStyleId": _mouth_styles,
			"hairstyleId": _hairstyles,
			"eyebrowId": _eyebrows,
		}[key]
		var options: Array = pool.keys()
		options.erase(next.get(key))
		if not options.is_empty():
			next[key] = options.pick_random()
	if not ALLOWED_EYE_PUPIL_STYLES.is_empty():
		next["eyePupilStyle"] = ALLOWED_EYE_PUPIL_STYLES.pick_random()
	if not _beards.is_empty() and randi() % 3 == 0:
		var beard_id: String = str(_beards.keys().pick_random())
		next["beardId"] = beard_id
		next["beardColorHex"] = str(next.get("hairColorHex", "#1b1817")).to_lower()
	else:
		next["beardId"] = null
		next.erase("beardColorHex")
	if not _tattoo_scars.is_empty() and randi() % 3 == 0:
		var mark_id: String = str(_tattoo_scars.keys().pick_random())
		next["tattooScarId"] = mark_id
		next["marks"] = [_build_surface_mark_spec(mark_id)]
	else:
		next["tattooScarId"] = null
		next["marks"] = []
	if not _face_accessories.is_empty() and randi() % 4 == 0:
		next["faceAccessoryId"] = str(_face_accessories.keys().pick_random())
	else:
		next["faceAccessoryId"] = null
	var skins := get_skin_palettes_for_race()
	var hairs := get_hair_palettes_for_race()
	var eyes := get_iris_palettes_for_race()
	if not skins.is_empty():
		_apply_skin_palette_to_recipe(next, skins.pick_random())
	if not hairs.is_empty():
		_apply_hair_palette_to_recipe(next, hairs.pick_random())
	if not eyes.is_empty():
		_apply_iris_palette_to_recipe(next, eyes.pick_random())
	return _commit_draft_mutation(next, draft_build_id, get_preview_wardrobe(), "random", "cosmetics")


func set_race(race_id: String) -> Dictionary:
	var rid: String = race_id.strip_edges()
	if not _race_profiles.has(rid):
		return _reject("invalid_race_id", "Unknown raceId '%s' not in body_profiles.json" % rid)

	var rp: Dictionary = _race_profiles[rid] as Dictionary
	var next: Dictionary = draft_recipe.duplicate(true)
	var default_bp: Dictionary = (rp.get("defaultBodyProfile", {}) as Dictionary).duplicate(true)
	var cur_bp: Dictionary = (next.get("bodyProfile", {}) as Dictionary).duplicate(true)
	var bounds: Dictionary = rp.get("morphBounds", {}) as Dictionary

	var h_pm: int = _clamp_int_range(
		int(round(float(cur_bp.get("heightPermille", default_bp.get("heightPermille", 1000))))),
		bounds.get("heightPermilleRange", [HEIGHT_PERMILLE_MIN, HEIGHT_PERMILLE_MAX]) as Array,
		HEIGHT_PERMILLE_MIN,
		HEIGHT_PERMILLE_MAX
	)
	var sh_pm: int = _clamp_int_range(
		int(round(float(default_bp.get("shoulderPermille", 1000)))),
		bounds.get("shoulderPermilleRange", [BODY_MORPH_MIN, BODY_MORPH_MAX]) as Array,
		BODY_MORPH_MIN,
		BODY_MORPH_MAX
	)
	var wa_pm: int = _clamp_int_range(
		int(round(float(default_bp.get("waistPermille", 1000)))),
		bounds.get("waistPermilleRange", [BODY_MORPH_MIN, BODY_MORPH_MAX]) as Array,
		BODY_MORPH_MIN,
		BODY_MORPH_MAX
	)
	var hip_pm: int = _clamp_int_range(
		int(round(float(default_bp.get("hipPermille", 1000)))),
		bounds.get("hipPermilleRange", [BODY_MORPH_MIN, BODY_MORPH_MAX]) as Array,
		BODY_MORPH_MIN,
		BODY_MORPH_MAX
	)
	var mu_pm: int = _clamp_int_range(
		int(round(float(default_bp.get("musclePermille", 1000)))),
		bounds.get("musclePermilleRange", [BODY_MORPH_MIN, BODY_MORPH_MAX]) as Array,
		BODY_MORPH_MIN,
		BODY_MORPH_MAX
	)

	var arch: String = str(default_bp.get("archetype", rp.get("defaultArchetype", "standard")))
	if arch != "petite" and arch != "standard" and arch != "stout":
		arch = "standard"

	var rig_pid: String = str(rp.get("rigProfileId", default_bp.get("profileId", "steppe_standard")))
	var ref_stature_m: float = float((rp.get("referenceBodyM", {}) as Dictionary).get("stature", 1.76))
	var h_scale: float = float(h_pm) / 1000.0
	var h_cm: int = clampi(int(round(ref_stature_m * h_scale * 100.0)), HEIGHT_CM_MIN, HEIGHT_CM_MAX)

	if rid != next.get("raceId"):
		next.erase("wardrobe")
	next["raceId"] = rid
	next["rigProfileId"] = rig_pid
	next["bodyProfile"] = {
		"profileId": rig_pid,
		"archetype": arch,
		"heightPermille": h_pm,
		"shoulderPermille": sh_pm,
		"waistPermille": wa_pm,
		"hipPermille": hip_pm,
		"musclePermille": mu_pm,
	}
	next["heightScale"] = h_scale
	next["heightCm"] = h_cm

	var def_face: String = str(rp.get("defaultFacePresetId", "steppe_heroic_01"))
	if _face_presets.has(def_face):
		next["facePresetId"] = def_face

	var def_pupil: String = str(rp.get("defaultEyePupilStyle", "round"))
	if ALLOWED_EYE_PUPIL_STYLES.has(def_pupil):
		next["eyePupilStyle"] = def_pupil

	var def_ear_v: Variant = rp.get("defaultEarHornAttachmentId", null)
	if rid == MYCONID_RACE_ID:
		next["hairstyleId"] = MYCONID_DEFAULT_HAIR_SLUG
		if _ear_horns.has(MYCONID_DEFAULT_CAP_ID):
			def_ear_v = MYCONID_DEFAULT_CAP_ID
	if def_ear_v == null or str(def_ear_v).strip_edges().is_empty():
		next["earHornAttachmentId"] = null
		next["speciesAttachments"] = []
	else:
		var def_ear_id: String = str(def_ear_v).strip_edges()
		if _ear_horns.has(def_ear_id):
			next["earHornAttachmentId"] = def_ear_id
			next["speciesAttachments"] = _build_species_attachments(def_ear_id, next)

	# Align default race skin/hair/iris if current skin isn't allowed for the new race
	var parent_race: String = str(rp.get("parentRaceId", "human"))
	var allowed_skins: Array[Dictionary] = get_skin_palettes_for_race(rid)
	if not allowed_skins.is_empty():
		var cur_skin_hex: String = str(next.get("skinToneHex", "")).to_lower()
		var skin_ok: bool = false
		for sp: Dictionary in allowed_skins:
			if str(sp.get("skinBase", "")).to_lower() == cur_skin_hex:
				skin_ok = true
				break
		if not skin_ok:
			_apply_skin_palette_to_recipe(next, allowed_skins[0])

	var allowed_hairs: Array[Dictionary] = get_hair_palettes_for_race(rid)
	if not allowed_hairs.is_empty():
		var cur_hair_hex: String = str(next.get("hairColorHex", "")).to_lower()
		var hair_ok: bool = false
		for hp: Dictionary in allowed_hairs:
			if str(hp.get("hairBase", "")).to_lower() == cur_hair_hex:
				hair_ok = true
				break
		if not hair_ok:
			_apply_hair_palette_to_recipe(next, allowed_hairs[0])

	var allowed_iris: Array[Dictionary] = get_iris_palettes_for_race(rid)
	if not allowed_iris.is_empty():
		var cur_iris_hex: String = str(next.get("eyeIrisHex", "")).to_lower()
		var iris_ok: bool = false
		for ip: Dictionary in allowed_iris:
			if str(ip.get("irisDark", "")).to_lower() == cur_iris_hex or str(ip.get("irisBright", "")).to_lower() == cur_iris_hex:
				iris_ok = true
				break
		if not iris_ok:
			_apply_iris_palette_to_recipe(next, allowed_iris[0])

	var next_build: String = _infer_build_id_from_recipe(next)
	return _commit_draft_mutation(next, next_build, preview_wardrobe.duplicate(true), "race", parent_race)


func use_fitted_body() -> Dictionary:
	if mirror_mode:
		return _reject("mirror_locked", "魔镜不能调整体型")
	var rid: String = draft_recipe.raceId
	var profile := Wardrobe.fitted_profile(rid)
	if profile.is_empty():
		return _reject("missing_fit", "当前种族没有已验证的试衣体型")
	var next := get_draft_recipe()
	next.bodyProfile.merge(profile, true)
	next.heightScale = 1.0
	next.heightCm = roundi(float(_race_profiles[rid].referenceBodyM.stature) * 100.0)
	return _commit_draft_mutation(next, profile.archetype, get_preview_wardrobe(), "body_build", "fitted")


func set_body_build(build_id: String) -> Dictionary:
	var bid: String = build_id.strip_edges().to_lower()
	if not _builds.has(bid):
		return _reject("invalid_body_build", "Unknown buildId '%s' (expected petite/standard/stout/tall)" % bid)

	var bspec: Dictionary = _builds[bid] as Dictionary
	var next: Dictionary = draft_recipe.duplicate(true)
	var rid: String = str(next.get("raceId", "c2_rc_race_steppe_nomad_human"))
	var rp: Dictionary = _race_profiles.get(rid, {}) as Dictionary
	var bounds: Dictionary = rp.get("morphBounds", {}) as Dictionary
	var cur_bp: Dictionary = (next.get("bodyProfile", {}) as Dictionary).duplicate(true)

	var arch: String = str(bspec.get("archetype", "standard"))
	if arch != "petite" and arch != "standard" and arch != "stout":
		arch = "standard"

	var h_pm: int = _clamp_int_range(
		int(round(float(bspec.get("heightPermille", 1000)))),
		bounds.get("heightPermilleRange", [HEIGHT_PERMILLE_MIN, HEIGHT_PERMILLE_MAX]) as Array,
		HEIGHT_PERMILLE_MIN,
		HEIGHT_PERMILLE_MAX
	)
	var sh_pm: int = _clamp_int_range(
		int(round(float(bspec.get("shoulderPermille", 1000)))),
		bounds.get("shoulderPermilleRange", [BODY_MORPH_MIN, BODY_MORPH_MAX]) as Array,
		BODY_MORPH_MIN,
		BODY_MORPH_MAX
	)
	var wa_pm: int = _clamp_int_range(
		int(round(float(bspec.get("waistPermille", 1000)))),
		bounds.get("waistPermilleRange", [BODY_MORPH_MIN, BODY_MORPH_MAX]) as Array,
		BODY_MORPH_MIN,
		BODY_MORPH_MAX
	)
	var hip_pm: int = _clamp_int_range(
		int(round(float(bspec.get("hipPermille", 1000)))),
		bounds.get("hipPermilleRange", [BODY_MORPH_MIN, BODY_MORPH_MAX]) as Array,
		BODY_MORPH_MIN,
		BODY_MORPH_MAX
	)
	var mu_pm: int = _clamp_int_range(
		int(round(float(bspec.get("musclePermille", 1000)))),
		bounds.get("musclePermilleRange", [BODY_MORPH_MIN, BODY_MORPH_MAX]) as Array,
		BODY_MORPH_MIN,
		BODY_MORPH_MAX
	)

	cur_bp["archetype"] = arch
	cur_bp["heightPermille"] = h_pm
	cur_bp["shoulderPermille"] = sh_pm
	cur_bp["waistPermille"] = wa_pm
	cur_bp["hipPermille"] = hip_pm
	cur_bp["musclePermille"] = mu_pm

	var ref_stature_m: float = float((rp.get("referenceBodyM", {}) as Dictionary).get("stature", 1.76))
	var h_scale: float = float(h_pm) / 1000.0
	var h_cm: int = clampi(int(round(ref_stature_m * h_scale * 100.0)), HEIGHT_CM_MIN, HEIGHT_CM_MAX)

	next["bodyProfile"] = cur_bp
	next["heightScale"] = h_scale
	next["heightCm"] = h_cm

	return _commit_draft_mutation(next, bid, preview_wardrobe.duplicate(true), "body_build", bid)


func set_height_scale(height_scale: float) -> Dictionary:
	if is_nan(height_scale) or is_inf(height_scale):
		return _reject("height_out_of_range", "Height scale must be finite")
	var min_h: float = 0.88
	var max_h: float = 1.14
	var hrange: Variant = body_profiles.get("heightScaleRange", [0.88, 1.14])
	if hrange is Array and (hrange as Array).size() >= 2:
		min_h = float((hrange as Array)[0])
		max_h = float((hrange as Array)[1])
	if height_scale < min_h - 0.0001 or height_scale > max_h + 0.0001:
		return _reject(
			"height_out_of_range",
			"Height scale %.3f outside [%.2f, %.2f]" % [height_scale, min_h, max_h]
		)

	var h_pm: int = clampi(int(round(height_scale * 1000.0)), HEIGHT_PERMILLE_MIN, HEIGHT_PERMILLE_MAX)
	var norm_scale: float = float(h_pm) / 1000.0
	var next: Dictionary = draft_recipe.duplicate(true)
	var bp: Dictionary = (next.get("bodyProfile", {}) as Dictionary).duplicate(true)
	bp["heightPermille"] = h_pm
	next["bodyProfile"] = bp
	next["heightScale"] = norm_scale

	var rid: String = str(next.get("raceId", "c2_rc_race_steppe_nomad_human"))
	var rp: Dictionary = _race_profiles.get(rid, {}) as Dictionary
	var ref_stature_m: float = float((rp.get("referenceBodyM", {}) as Dictionary).get("stature", 1.76))
	next["heightCm"] = clampi(int(round(ref_stature_m * norm_scale * 100.0)), HEIGHT_CM_MIN, HEIGHT_CM_MAX)

	return _commit_draft_mutation(next, draft_build_id, preview_wardrobe.duplicate(true), "height_scale", "%.3f" % norm_scale)


func set_body_morphs(
	shoulder_permille: int,
	waist_permille: int,
	hip_permille: int,
	muscle_permille: int
) -> Dictionary:
	var rid: String = str(draft_recipe.get("raceId", "c2_rc_race_steppe_nomad_human"))
	var rp: Dictionary = _race_profiles.get(rid, {}) as Dictionary
	var bounds: Dictionary = rp.get("morphBounds", {}) as Dictionary

	if not _int_within_range(shoulder_permille, bounds.get("shoulderPermilleRange", [BODY_MORPH_MIN, BODY_MORPH_MAX]) as Array, BODY_MORPH_MIN, BODY_MORPH_MAX):
		return _reject("morph_out_of_range", "shoulderPermille %d outside race bounds" % shoulder_permille)
	if not _int_within_range(waist_permille, bounds.get("waistPermilleRange", [BODY_MORPH_MIN, BODY_MORPH_MAX]) as Array, BODY_MORPH_MIN, BODY_MORPH_MAX):
		return _reject("morph_out_of_range", "waistPermille %d outside race bounds" % waist_permille)
	if not _int_within_range(hip_permille, bounds.get("hipPermilleRange", [BODY_MORPH_MIN, BODY_MORPH_MAX]) as Array, BODY_MORPH_MIN, BODY_MORPH_MAX):
		return _reject("morph_out_of_range", "hipPermille %d outside race bounds" % hip_permille)
	if not _int_within_range(muscle_permille, bounds.get("musclePermilleRange", [BODY_MORPH_MIN, BODY_MORPH_MAX]) as Array, BODY_MORPH_MIN, BODY_MORPH_MAX):
		return _reject("morph_out_of_range", "musclePermille %d outside race bounds" % muscle_permille)

	var next: Dictionary = draft_recipe.duplicate(true)
	var bp: Dictionary = (next.get("bodyProfile", {}) as Dictionary).duplicate(true)
	bp["shoulderPermille"] = shoulder_permille
	bp["waistPermille"] = waist_permille
	bp["hipPermille"] = hip_permille
	bp["musclePermille"] = muscle_permille
	next["bodyProfile"] = bp

	return _commit_draft_mutation(next, draft_build_id, preview_wardrobe.duplicate(true), "body_morphs", "%d/%d/%d/%d" % [shoulder_permille, waist_permille, hip_permille, muscle_permille])


func set_face_preset(face_preset_id: String) -> Dictionary:
	var fid: String = face_preset_id.strip_edges()
	if not _face_presets.has(fid) and not _extra_valid_face_ids.has(fid):
		return _reject("invalid_face_preset", "Unknown facePresetId '%s' not in face_profiles.json" % fid)
	var next: Dictionary = draft_recipe.duplicate(true)
	next["facePresetId"] = fid
	return _commit_draft_mutation(next, draft_build_id, preview_wardrobe.duplicate(true), "face_preset", fid)


func set_hairstyle(hairstyle_id: String) -> Dictionary:
	var hid: String = hairstyle_id.strip_edges()
	if not _hairstyles.has(hid) and not _extra_valid_hair_ids.has(hid):
		return _reject("invalid_hairstyle", "Unknown hairstyleId '%s' not in face_profiles.json or palette_sets.json" % hid)
	var next: Dictionary = draft_recipe.duplicate(true)
	next["hairstyleId"] = hid
	return _commit_draft_mutation(next, draft_build_id, preview_wardrobe.duplicate(true), "hairstyle", hid)


func set_eyebrow(eyebrow_id: String) -> Dictionary:
	var eid: String = eyebrow_id.strip_edges()
	if not _eyebrows.has(eid) and not _extra_valid_brow_ids.has(eid):
		return _reject("invalid_eyebrow", "Unknown eyebrowId '%s' not in face_profiles.json" % eid)
	var next: Dictionary = draft_recipe.duplicate(true)
	next["eyebrowId"] = eid
	return _commit_draft_mutation(next, draft_build_id, preview_wardrobe.duplicate(true), "eyebrow", eid)


func set_beard(beard_id: Variant) -> Dictionary:
	var next: Dictionary = draft_recipe.duplicate(true)
	if beard_id == null or str(beard_id).strip_edges().is_empty() or str(beard_id).strip_edges().to_lower() == "none":
		next["beardId"] = null
		next.erase("beardColorHex")
		return _commit_draft_mutation(next, draft_build_id, preview_wardrobe.duplicate(true), "beard", "none")

	var bid: String = str(beard_id).strip_edges()
	if not _beards.has(bid) and not _extra_valid_beard_ids.has(bid):
		return _reject("invalid_beard", "Unknown beardId '%s' not in face_profiles.json" % bid)
	next["beardId"] = bid
	var channels: Dictionary = (next.get("paletteChannels", {}) as Dictionary).duplicate(true)
	var bhex: String = str(next.get("beardColorHex", channels.get("beard", next.get("hairColorHex", "#1b1817")))).to_lower()
	if not is_valid_hex_color(bhex):
		bhex = str(next.get("hairColorHex", "#1b1817")).to_lower()
	next["beardColorHex"] = bhex
	channels["beard"] = bhex
	next["paletteChannels"] = channels
	return _commit_draft_mutation(next, draft_build_id, preview_wardrobe.duplicate(true), "beard", bid)


func set_ear_horn_attachment(attachment_id: Variant) -> Dictionary:
	var next: Dictionary = draft_recipe.duplicate(true)
	if attachment_id == null or str(attachment_id).strip_edges().is_empty() or str(attachment_id).strip_edges().to_lower() == "none":
		next["earHornAttachmentId"] = null
		next["speciesAttachments"] = []
		return _commit_draft_mutation(next, draft_build_id, preview_wardrobe.duplicate(true), "ear_horn", "none")

	var aid: String = str(attachment_id).strip_edges()
	if not _ear_horns.has(aid):
		return _reject("invalid_ear_horn", "Unknown earHornAttachmentId '%s' not in face_profiles.json" % aid)
	next["earHornAttachmentId"] = aid
	next["speciesAttachments"] = _build_species_attachments(aid, next)
	return _commit_draft_mutation(next, draft_build_id, preview_wardrobe.duplicate(true), "ear_horn", aid)


func set_tattoo_scar(mark_id: Variant) -> Dictionary:
	var next: Dictionary = draft_recipe.duplicate(true)
	if mark_id == null or str(mark_id).strip_edges().is_empty() or str(mark_id).strip_edges().to_lower() == "none":
		next["tattooScarId"] = null
		next["marks"] = []
		return _commit_draft_mutation(next, draft_build_id, preview_wardrobe.duplicate(true), "tattoo_scar", "none")

	var mid: String = str(mark_id).strip_edges()
	if not _tattoo_scars.has(mid) and not _extra_valid_mark_ids.has(mid):
		return _reject("invalid_tattoo_scar", "Unknown tattooScarId '%s' not in face_profiles.json" % mid)

	next["tattooScarId"] = mid
	var mark_spec: Dictionary = _build_surface_mark_spec(mid)
	next["marks"] = [mark_spec]
	var channels: Dictionary = (next.get("paletteChannels", {}) as Dictionary).duplicate(true)
	var mhex: String = str(mark_spec.get("colorHex", "#b47c6a")).to_lower()
	if is_valid_hex_color(mhex):
		var mkind: String = str(mark_spec.get("kind", "scar"))
		if mkind == "scar":
			channels["scar"] = mhex
		else:
			channels["tattoo"] = mhex
	next["paletteChannels"] = channels
	return _commit_draft_mutation(next, draft_build_id, preview_wardrobe.duplicate(true), "tattoo_scar", mid)


func set_skin_color(hex_or_palette_id: String) -> Dictionary:
	var raw: String = hex_or_palette_id.strip_edges()
	var lower: String = raw.to_lower()
	var pal: Dictionary = {}
	if _skin_palettes_by_id.has(raw):
		pal = _skin_palettes_by_id[raw] as Dictionary
	elif _skin_palettes_by_hex.has(lower):
		pal = _skin_palettes_by_hex[lower] as Dictionary
	else:
		return _reject("invalid_skin_color", "Skin color '%s' is not a valid palette_sets.json entry" % raw)

	var next: Dictionary = draft_recipe.duplicate(true)
	_apply_skin_palette_to_recipe(next, pal)
	return _commit_draft_mutation(next, draft_build_id, preview_wardrobe.duplicate(true), "skin_color", str(pal["id"]))


func set_hair_color(hex_or_palette_id: String) -> Dictionary:
	var raw: String = hex_or_palette_id.strip_edges()
	var lower: String = raw.to_lower()
	var pal: Dictionary = {}
	if _hair_palettes_by_id.has(raw):
		pal = _hair_palettes_by_id[raw] as Dictionary
	elif _hair_palettes_by_hex.has(lower):
		pal = _hair_palettes_by_hex[lower] as Dictionary
	else:
		return _reject("invalid_hair_color", "Hair color '%s' is not a valid palette_sets.json entry" % raw)

	var next: Dictionary = draft_recipe.duplicate(true)
	_apply_hair_palette_to_recipe(next, pal)
	return _commit_draft_mutation(next, draft_build_id, preview_wardrobe.duplicate(true), "hair_color", str(pal["id"]))


func set_face_style(style_id: String) -> Dictionary:
	var sid: String = style_id.strip_edges().to_lower()
	if not ALLOWED_FACE_STYLES.has(sid):
		return _reject("invalid_face_style", "Unknown faceStyle '%s'" % style_id)
	var next: Dictionary = draft_recipe.duplicate(true)
	next["faceStyle"] = sid
	return _commit_draft_mutation(next, draft_build_id, preview_wardrobe.duplicate(true), "face_style", sid)


func set_eye_shape(eye_shape_id: String) -> Dictionary:
	var eid: String = eye_shape_id.strip_edges()
	if not _eye_shapes.has(eid) and not ALLOWED_EYE_SHAPE_IDS.has(eid):
		return _reject("invalid_eye_shape", "Unknown eyeShapeId '%s' not in face_profiles.json" % eid)
	var next: Dictionary = draft_recipe.duplicate(true)
	next["eyeShapeId"] = eid
	return _commit_draft_mutation(next, draft_build_id, preview_wardrobe.duplicate(true), "eye_shape", eid)


func set_eye_pupil_style(pupil_style: String) -> Dictionary:
	var pid: String = pupil_style.strip_edges()
	if not ALLOWED_EYE_PUPIL_STYLES.has(pid):
		return _reject("invalid_eye_pupil_style", "Unknown eyePupilStyle '%s'" % pid)
	var next: Dictionary = draft_recipe.duplicate(true)
	next["eyePupilStyle"] = pid
	return _commit_draft_mutation(next, draft_build_id, preview_wardrobe.duplicate(true), "eye_pupil", pid)


func set_nose_style(nose_style_id: String) -> Dictionary:
	var nid: String = nose_style_id.strip_edges()
	if not _nose_styles.has(nid) and not ALLOWED_NOSE_STYLE_IDS.has(nid):
		return _reject("invalid_nose_style", "Unknown noseStyleId '%s' not in face_profiles.json" % nid)
	var next: Dictionary = draft_recipe.duplicate(true)
	next["noseStyleId"] = nid
	return _commit_draft_mutation(next, draft_build_id, preview_wardrobe.duplicate(true), "nose_style", nid)


func set_mouth_style(mouth_style_id: String) -> Dictionary:
	var mid: String = mouth_style_id.strip_edges()
	if not _mouth_styles.has(mid) and not ALLOWED_MOUTH_STYLE_IDS.has(mid):
		return _reject("invalid_mouth_style", "Unknown mouthStyleId '%s' not in face_profiles.json" % mid)
	var next: Dictionary = draft_recipe.duplicate(true)
	next["mouthStyleId"] = mid
	return _commit_draft_mutation(next, draft_build_id, preview_wardrobe.duplicate(true), "mouth_style", mid)


func set_face_accessory(accessory_id: Variant) -> Dictionary:
	var next: Dictionary = draft_recipe.duplicate(true)
	if accessory_id == null or str(accessory_id).strip_edges().is_empty() or str(accessory_id).strip_edges().to_lower() == "none":
		next["faceAccessoryId"] = null
		return _commit_draft_mutation(next, draft_build_id, preview_wardrobe.duplicate(true), "face_accessory", "none")
	var aid: String = str(accessory_id).strip_edges()
	if not _face_accessories.has(aid) and not ALLOWED_FACE_ACCESSORY_IDS.has(aid):
		return _reject("invalid_face_accessory", "Unknown faceAccessoryId '%s' not in face_profiles.json" % aid)
	next["faceAccessoryId"] = aid
	return _commit_draft_mutation(next, draft_build_id, preview_wardrobe.duplicate(true), "face_accessory", aid)


func set_eye_iris_color(hex_or_palette_id: String) -> Dictionary:
	var raw: String = hex_or_palette_id.strip_edges()
	var lower: String = raw.to_lower()
	var pal: Dictionary = {}
	if _iris_palettes_by_id.has(raw):
		pal = _iris_palettes_by_id[raw] as Dictionary
	elif _iris_palettes_by_hex.has(lower):
		pal = _iris_palettes_by_hex[lower] as Dictionary
	else:
		return _reject("invalid_eye_iris_color", "Eye iris color '%s' is not a valid palette_sets.json entry" % raw)

	var next: Dictionary = draft_recipe.duplicate(true)
	_apply_iris_palette_to_recipe(next, pal)
	return _commit_draft_mutation(next, draft_build_id, preview_wardrobe.duplicate(true), "eye_iris_color", str(pal["id"]))


# Preview-only Wardrobe Mutators (NEVER mutate authoritative inventory/loadout or hairstyleId!)

func set_preview_outfit(outfit_id: String) -> Dictionary:
	var oid: String = outfit_id.strip_edges()
	var valid_outfits: Array[String] = ["none", "steppe_deel_a", "steppe_falconer_b"]
	if not valid_outfits.has(oid):
		return _reject("invalid_preview_outfit", "Unsupported preview outfit '%s'" % oid)
	var next_prev: Dictionary = preview_wardrobe.duplicate(true)
	next_prev["outfit_id"] = oid
	next_prev["preview_only"] = true
	if oid == "steppe_deel_a" and str(next_prev.get("dye_palette_id", "")).is_empty():
		next_prev["dye_palette_id"] = "steppe_blue"
	elif oid == "steppe_falconer_b" and str(next_prev.get("dye_palette_id", "")).is_empty():
		next_prev["dye_palette_id"] = "steppe_umber"
	return _commit_draft_mutation(draft_recipe.duplicate(true), draft_build_id, next_prev, "preview_outfit", oid)


func set_preview_hat_visible(hat_visible: bool) -> Dictionary:
	var next_prev: Dictionary = preview_wardrobe.duplicate(true)
	next_prev["hat_visible"] = hat_visible
	next_prev["preview_only"] = true
	return _commit_draft_mutation(draft_recipe.duplicate(true), draft_build_id, next_prev, "preview_hat", "on" if hat_visible else "off")


func set_preview_dye_palette(palette_id: String) -> Dictionary:
	var pid: String = palette_id.strip_edges()
	if not _dye_palettes_by_id.has(pid):
		return _reject("invalid_dye_palette", "Unknown dye palette '%s' not in palette_sets.json / steppe_outfits.json" % pid)
	var next_prev: Dictionary = preview_wardrobe.duplicate(true)
	next_prev["dye_palette_id"] = pid
	next_prev["preview_only"] = true
	return _commit_draft_mutation(draft_recipe.duplicate(true), draft_build_id, next_prev, "preview_dye", pid)


# ============================================================================
# Fail-Closed Validation (Matches Rust `validate_appearance_recipe` + JSON Bounds)
# ============================================================================

func validate_recipe(recipe: Dictionary) -> Dictionary:
	var errors: Array[String] = []
	if int(recipe.get("schemaVersion", 0)) != SCHEMA_VERSION:
		errors.append("schemaVersion must equal %d" % SCHEMA_VERSION)
	if str(recipe.get("rigVersion", "")) != CANONICAL_RIG_VERSION:
		errors.append("rigVersion must equal '%s'" % CANONICAL_RIG_VERSION)

	var aid: String = str(recipe.get("actorId", ""))
	if not is_valid_slug(aid):
		errors.append("invalid actorId slug '%s'" % aid)

	var rid: String = str(recipe.get("raceId", ""))
	if not is_valid_slug(rid) or (catalogs_loaded and not _race_profiles.has(rid)):
		errors.append("invalid or unknown raceId '%s'" % rid)

	var bp_v: Variant = recipe.get("bodyProfile", null)
	if not (bp_v is Dictionary):
		errors.append("missing bodyProfile dictionary")
	else:
		var bp: Dictionary = bp_v as Dictionary
		var bpid: String = str(bp.get("profileId", ""))
		if not is_valid_slug(bpid):
			errors.append("invalid bodyProfile.profileId '%s'" % bpid)
		var arch: String = str(bp.get("archetype", ""))
		if arch != "petite" and arch != "standard" and arch != "stout":
			errors.append("invalid bodyProfile.archetype '%s'" % arch)
		var h_pm: int = int(bp.get("heightPermille", 0))
		if h_pm < HEIGHT_PERMILLE_MIN or h_pm > HEIGHT_PERMILLE_MAX:
			errors.append("bodyProfile.heightPermille %d outside [%d, %d]" % [h_pm, HEIGHT_PERMILLE_MIN, HEIGHT_PERMILLE_MAX])
		var sh_pm: int = int(bp.get("shoulderPermille", 0))
		var wa_pm: int = int(bp.get("waistPermille", 0))
		var mu_pm: int = int(bp.get("musclePermille", 0))
		if sh_pm < BODY_MORPH_MIN or sh_pm > BODY_MORPH_MAX:
			errors.append("bodyProfile.shoulderPermille %d outside bounds" % sh_pm)
		if wa_pm < BODY_MORPH_MIN or wa_pm > BODY_MORPH_MAX:
			errors.append("bodyProfile.waistPermille %d outside bounds" % wa_pm)
		if mu_pm < BODY_MORPH_MIN or mu_pm > BODY_MORPH_MAX:
			errors.append("bodyProfile.musclePermille %d outside bounds" % mu_pm)
		if bp.has("hipPermille") and bp["hipPermille"] != null:
			var hip_pm: int = int(bp.get("hipPermille", 0))
			if hip_pm < BODY_MORPH_MIN or hip_pm > BODY_MORPH_MAX:
				errors.append("bodyProfile.hipPermille %d outside bounds" % hip_pm)

		var hs: float = float(recipe.get("heightScale", 0.0))
		if is_nan(hs) or is_inf(hs) or hs < 0.88 - 0.0001 or hs > 1.14 + 0.0001:
			errors.append("heightScale %.4f outside [0.88, 1.14]" % hs)
		elif absf(hs - float(h_pm) / 1000.0) > 0.005:
			errors.append("heightScale %.4f disagrees with heightPermille %d" % [hs, h_pm])

	var h_cm: int = int(recipe.get("heightCm", 0))
	if h_cm < HEIGHT_CM_MIN or h_cm > HEIGHT_CM_MAX:
		errors.append("heightCm %d outside [%d, %d]" % [h_cm, HEIGHT_CM_MIN, HEIGHT_CM_MAX])

	var face_id: String = str(recipe.get("facePresetId", ""))
	if not is_valid_slug(face_id):
		errors.append("invalid facePresetId '%s'" % face_id)
	var hair_id: String = str(recipe.get("hairstyleId", ""))
	if not is_valid_slug(hair_id):
		errors.append("invalid hairstyleId '%s'" % hair_id)
	var brow_id: String = str(recipe.get("eyebrowId", ""))
	if not is_valid_slug(brow_id):
		errors.append("invalid eyebrowId '%s'" % brow_id)

	if recipe.get("beardId", null) != null and not is_valid_slug(str(recipe["beardId"])):
		errors.append("invalid beardId '%s'" % str(recipe["beardId"]))
	if recipe.get("earHornAttachmentId", null) != null and not is_valid_slug(str(recipe["earHornAttachmentId"])):
		errors.append("invalid earHornAttachmentId '%s'" % str(recipe["earHornAttachmentId"]))
	if recipe.get("tattooScarId", null) != null and not is_valid_slug(str(recipe["tattooScarId"])):
		errors.append("invalid tattooScarId '%s'" % str(recipe["tattooScarId"]))

	for hex_field: String in ["skinToneHex", "hairColorHex", "eyeIrisHex", "eyebrowColorHex"]:
		var hv: String = str(recipe.get(hex_field, ""))
		if not is_valid_hex_color(hv):
			errors.append("invalid hex at %s: '%s'" % [hex_field, hv])
	if recipe.has("beardColorHex") and recipe["beardColorHex"] != null:
		var bh: String = str(recipe["beardColorHex"])
		if not is_valid_hex_color(bh):
			errors.append("invalid hex at beardColorHex: '%s'" % bh)

	var pupil: String = str(recipe.get("eyePupilStyle", "round"))
	if not ALLOWED_EYE_PUPIL_STYLES.has(pupil):
		errors.append("invalid eyePupilStyle '%s'" % pupil)

	if recipe.has("faceStyle") and recipe["faceStyle"] != null:
		var fs_id: String = str(recipe["faceStyle"])
		if not ALLOWED_FACE_STYLES.has(fs_id):
			errors.append("invalid faceStyle '%s'" % fs_id)
	if recipe.has("eyeShapeId") and recipe["eyeShapeId"] != null:
		var es_id: String = str(recipe["eyeShapeId"])
		if not _eye_shapes.has(es_id) and not ALLOWED_EYE_SHAPE_IDS.has(es_id):
			errors.append("invalid eyeShapeId '%s'" % es_id)
	if recipe.has("noseStyleId") and recipe["noseStyleId"] != null:
		var ns_id: String = str(recipe["noseStyleId"])
		if not _nose_styles.has(ns_id) and not ALLOWED_NOSE_STYLE_IDS.has(ns_id):
			errors.append("invalid noseStyleId '%s'" % ns_id)
	if recipe.has("mouthStyleId") and recipe["mouthStyleId"] != null:
		var ms_id: String = str(recipe["mouthStyleId"])
		if not _mouth_styles.has(ms_id) and not ALLOWED_MOUTH_STYLE_IDS.has(ms_id):
			errors.append("invalid mouthStyleId '%s'" % ms_id)
	if recipe.has("faceAccessoryId") and recipe["faceAccessoryId"] != null:
		var fa_id: String = str(recipe["faceAccessoryId"])
		if not _face_accessories.has(fa_id) and not ALLOWED_FACE_ACCESSORY_IDS.has(fa_id):
			errors.append("invalid faceAccessoryId '%s'" % fa_id)

	var ch_v: Variant = recipe.get("paletteChannels", {})
	if ch_v is Dictionary:
		var ch_d: Dictionary = ch_v as Dictionary
		for ck_raw: Variant in ch_d.keys():
			var ck: String = str(ck_raw)
			if not CANONICAL_PALETTE_CHANNELS_15.has(ck):
				errors.append("unknown paletteChannels key '%s'" % ck)
			if not is_valid_hex_color(str(ch_d[ck_raw])):
				errors.append("invalid paletteChannels[%s] hex '%s'" % [ck, str(ch_d[ck_raw])])

	var marks_v: Variant = recipe.get("marks", [])
	if marks_v is Array:
		for m_raw: Variant in marks_v as Array:
			if m_raw is Dictionary:
				var md: Dictionary = m_raw as Dictionary
				if not is_valid_slug(str(md.get("id", ""))):
					errors.append("invalid mark id")
				if not ALLOWED_ANCHORS_13.has(str(md.get("anchor", ""))):
					errors.append("invalid mark anchor '%s'" % str(md.get("anchor", "")))
				if md.has("colorHex") and md["colorHex"] != null and not is_valid_hex_color(str(md["colorHex"])):
					errors.append("invalid mark colorHex")

	var sp_v: Variant = recipe.get("speciesAttachments", [])
	if sp_v is Array:
		for s_raw: Variant in sp_v as Array:
			if s_raw is Dictionary:
				var sd: Dictionary = s_raw as Dictionary
				if not is_valid_slug(str(sd.get("id", ""))):
					errors.append("invalid speciesAttachment id")
				if not ALLOWED_ANCHORS_13.has(str(sd.get("anchor", ""))):
					errors.append("invalid speciesAttachment anchor '%s'" % str(sd.get("anchor", "")))

	if errors.is_empty():
		return {"ok": true, "errors": []}
	return {
		"ok": false,
		"code": "validation_failed",
		"error": "; ".join(errors),
		"errors": errors,
	}


static func is_valid_slug(value: String) -> bool:
	var n: int = value.length()
	if n < 2 or n > 96:
		return false
	var first: int = value.unicode_at(0)
	if not ((first >= 97 and first <= 122) or (first >= 48 and first <= 57)):
		return false
	for i: int in range(n):
		var c: int = value.unicode_at(i)
		var ok_ch: bool = (
			(c >= 97 and c <= 122)
			or (c >= 48 and c <= 57)
			or c == 95 # _
			or c == 46 # .
			or c == 58 # :
			or c == 45 # -
		)
		if not ok_ch:
			return false
	return true


static func is_valid_hex_color(value: String) -> bool:
	if value.length() != 7 or value.unicode_at(0) != 35: # '#'
		return false
	for i: int in range(1, 7):
		var c: int = value.unicode_at(i)
		var is_hex: bool = (
			(c >= 48 and c <= 57)
			or (c >= 65 and c <= 70)
			or (c >= 97 and c <= 102)
		)
		if not is_hex:
			return false
	return true


# ============================================================================
# Catalog Accessors & UI Presentation Queries
# ============================================================================

func get_snapshot() -> Dictionary:
	return {
		"actor_id": actor_id,
		"committed_revision": committed_revision,
		"committed_recipe": committed_recipe.duplicate(true),
		"draft_recipe": draft_recipe.duplicate(true),
		"build_id": draft_build_id,
		"preview_wardrobe": preview_wardrobe.duplicate(true),
		"is_dirty": is_dirty(),
		"is_appearance_dirty": is_appearance_dirty(),
		"is_preview_dirty": is_preview_dirty(),
		"can_undo": can_undo(),
		"can_redo": can_redo(),
		"undo_depth": _undo_stack.size(),
		"redo_depth": _redo_stack.size(),
	}


func get_committed_recipe() -> Dictionary:
	return committed_recipe.duplicate(true)


func get_draft_recipe() -> Dictionary:
	return draft_recipe.duplicate(true)


func get_preview_wardrobe() -> Dictionary:
	return preview_wardrobe.duplicate(true)


func get_current_dye_colors() -> Dictionary:
	var pid: String = str(preview_wardrobe.get("dye_palette_id", "steppe_blue"))
	var pal: Dictionary = _dye_palettes_by_id.get(pid, {}) as Dictionary
	if pal.is_empty():
		return {
			"palette_id": pid,
			"cloth_primary": "#284c7a",
			"cloth_secondary": "#9b2c26",
			"cloth_accent": "#d9a441",
			"leather": "#593b25",
			"metal": "#b8bfc9",
		}
	return {
		"palette_id": pid,
		"cloth_primary": str(pal.get("primary", pal.get("fabricPrimary", "#284c7a"))).to_lower(),
		"cloth_secondary": str(pal.get("secondary", pal.get("leather", "#9b2c26"))).to_lower(),
		"cloth_accent": str(pal.get("accent", pal.get("fabricTrim", "#d9a441"))).to_lower(),
		"leather": str(pal.get("leather", "#593b25")).to_lower(),
		"metal": str(pal.get("metal", "#b8bfc9")).to_lower(),
	}


func get_race_options() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var ordered_ids: Array[String] = []
	# Place Steppe Nomad & Morningstar Human first, then remaining catalog races deterministically
	for pinned: String in ["c2_rc_race_steppe_nomad_human", "c2_rc_race_morningstar_human"]:
		if _race_profiles.has(pinned):
			ordered_ids.append(pinned)
	var rest: Array[String] = []
	for k: Variant in _race_profiles.keys():
		var ks: String = str(k)
		if not ordered_ids.has(ks):
			rest.append(ks)
	rest.sort()
	for r_id: String in rest:
		ordered_ids.append(r_id)

	for rid: String in ordered_ids:
		var rp: Dictionary = _race_profiles[rid] as Dictionary
		out.append({
			"id": rid,
			"label_zh": str(RACE_LABELS_ZH.get(rid, rid)),
			"parent_race": str(rp.get("parentRaceId", "human")),
			"rig_profile_id": str(rp.get("rigProfileId", "")),
			"stature_m": float((rp.get("referenceBodyM", {}) as Dictionary).get("stature", 1.76)),
		})
	return out


func get_build_options() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for bid: String in BUILD_ORDER:
		if _builds.has(bid):
			var b: Dictionary = _builds[bid] as Dictionary
			out.append({
				"id": bid,
				"label_zh": str(BUILD_LABELS_ZH.get(bid, str(b.get("label", bid)))),
				"archetype": str(b.get("archetype", "standard")),
				"height_scale": float(b.get("heightScale", 1.0)),
			})
	return out


func get_face_preset_options() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var keys: Array[String] = []
	for k: Variant in _face_presets.keys():
		keys.append(str(k))
	keys.sort()
	for fid: String in keys:
		var fp: Dictionary = _face_presets[fid] as Dictionary
		out.append({
			"id": fid,
			"label_zh": str(fp.get("labelZh", fp.get("label", fid))),
			"label": str(fp.get("label", fid)),
		})
	return out


func get_hairstyle_options() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var keys: Array[String] = []
	for k: Variant in _hairstyles.keys():
		keys.append(str(k))
	keys.sort()
	for hid: String in keys:
		var hp: Dictionary = _hairstyles[hid] as Dictionary
		out.append({
			"id": hid,
			"label_zh": str(hp.get("labelZh", hp.get("label", hid))),
			"label": str(hp.get("label", hid)),
			"hidden_regions_under_hat": (hp.get("hiddenRegionsUnderHat", []) as Array).duplicate(),
		})
	return out


func get_eyebrow_options() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var keys: Array[String] = []
	for k: Variant in _eyebrows.keys():
		keys.append(str(k))
	keys.sort()
	for eid: String in keys:
		var ep: Dictionary = _eyebrows[eid] as Dictionary
		out.append({
			"id": eid,
			"label_zh": str(ep.get("labelZh", ep.get("label", eid))),
			"label": str(ep.get("label", eid)),
		})
	return out


func get_beard_options(include_none: bool = true) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if include_none:
		out.append({"id": "none", "label_zh": "无胡须", "label": "None"})
	var keys: Array[String] = []
	for k: Variant in _beards.keys():
		keys.append(str(k))
	keys.sort()
	for bid: String in keys:
		var bp: Dictionary = _beards[bid] as Dictionary
		out.append({
			"id": bid,
			"label_zh": str(bp.get("labelZh", bp.get("label", bid))),
			"label": str(bp.get("label", bid)),
		})
	return out


func get_ear_horn_options(include_none: bool = true) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if include_none:
		out.append({"id": "none", "label_zh": "无附加", "label": "None", "kind": "none"})
	var keys: Array[String] = []
	for k: Variant in _ear_horns.keys():
		keys.append(str(k))
	keys.sort()
	for aid: String in keys:
		var ap: Dictionary = _ear_horns[aid] as Dictionary
		out.append({
			"id": aid,
			"label_zh": str(ap.get("labelZh", ap.get("label", aid))),
			"label": str(ap.get("label", aid)),
			"kind": str(ap.get("kind", "ear")),
		})
	return out


func get_tattoo_scar_options(include_none: bool = true) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if include_none:
		out.append({"id": "none", "label_zh": "无纹疤", "label": "None", "kind": "none"})
	var keys: Array[String] = []
	for k: Variant in _tattoo_scars.keys():
		keys.append(str(k))
	keys.sort()
	for mid: String in keys:
		var mp: Dictionary = _tattoo_scars[mid] as Dictionary
		out.append({
			"id": mid,
			"label_zh": str(mp.get("labelZh", mp.get("label", mid))),
			"label": str(mp.get("label", mid)),
			"kind": str(mp.get("kind", "scar")),
		})
	return out


func get_face_style_options() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for sid: String in ALLOWED_FACE_STYLES:
		out.append({
			"id": sid,
			"label_zh": str(FACE_STYLE_LABELS_ZH.get(sid, sid)),
			"label": "Planar Noir (A)" if sid == "planar_noir" else "Sculpted C3",
		})
	return out


func get_eye_shape_options() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for eid: String in ALLOWED_EYE_SHAPE_IDS:
		if _eye_shapes.has(eid):
			var ep: Dictionary = _eye_shapes[eid] as Dictionary
			out.append({
				"id": eid,
				"label_zh": str(ep.get("labelZh", ep.get("label", eid))),
				"label": str(ep.get("label", eid)),
			})
	return out


func get_eye_pupil_options() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for pid: String in ALLOWED_EYE_PUPIL_STYLES:
		out.append({
			"id": pid,
			"label_zh": str(EYE_PUPIL_LABELS_ZH.get(pid, pid)),
			"label": pid,
		})
	return out


func get_nose_style_options() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for nid: String in ALLOWED_NOSE_STYLE_IDS:
		if _nose_styles.has(nid):
			var np: Dictionary = _nose_styles[nid] as Dictionary
			out.append({
				"id": nid,
				"label_zh": str(np.get("labelZh", np.get("label", nid))),
				"label": str(np.get("label", nid)),
			})
	return out


func get_mouth_style_options() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for mid: String in ALLOWED_MOUTH_STYLE_IDS:
		if _mouth_styles.has(mid):
			var mp: Dictionary = _mouth_styles[mid] as Dictionary
			out.append({
				"id": mid,
				"label_zh": str(mp.get("labelZh", mp.get("label", mid))),
				"label": str(mp.get("label", mid)),
			})
	return out


func get_face_accessory_options(include_none: bool = true) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if include_none:
		out.append({"id": "none", "label_zh": "无面饰", "label": "None"})
	for aid: String in ALLOWED_FACE_ACCESSORY_IDS:
		if _face_accessories.has(aid):
			var ap: Dictionary = _face_accessories[aid] as Dictionary
			out.append({
				"id": aid,
				"label_zh": str(ap.get("labelZh", ap.get("label", aid))),
				"label": str(ap.get("label", aid)),
			})
	return out


func get_skin_palettes_for_race(race_id: String = "") -> Array[Dictionary]:
	var rid: String = race_id if not race_id.is_empty() else str(draft_recipe.get("raceId", "c2_rc_race_steppe_nomad_human"))
	var rp: Dictionary = _race_profiles.get(rid, {}) as Dictionary
	var parent_race: String = str(rp.get("parentRaceId", "human"))
	var raw_list: Array = palette_sets.get("skinPalettes", []) as Array
	var matched: Array[Dictionary] = []
	for item_v: Variant in raw_list:
		if not (item_v is Dictionary):
			continue
		var item: Dictionary = item_v as Dictionary
		var allowed_races: Array = item.get("allowedParentRaces", []) as Array
		var allowed_ids: Array = item.get("allowedRaceIds", []) as Array
		var ok_race: bool = allowed_races.is_empty() or allowed_races.has(parent_race)
		if ok_race and not allowed_ids.is_empty() and not allowed_ids.has(rid):
			ok_race = false
		if ok_race:
			var d: Dictionary = item.duplicate(true)
			d["label_zh"] = str(SKIN_PALETTE_LABELS_ZH.get(str(d.get("id", "")), str(d.get("id", ""))))
			matched.append(d)
	if matched.is_empty():
		for item_v2: Variant in raw_list:
			if item_v2 is Dictionary:
				var d2: Dictionary = (item_v2 as Dictionary).duplicate(true)
				d2["label_zh"] = str(SKIN_PALETTE_LABELS_ZH.get(str(d2.get("id", "")), str(d2.get("id", ""))))
				matched.append(d2)
	return matched


func get_hair_palettes_for_race(race_id: String = "") -> Array[Dictionary]:
	var rid: String = race_id if not race_id.is_empty() else str(draft_recipe.get("raceId", "c2_rc_race_steppe_nomad_human"))
	var rp: Dictionary = _race_profiles.get(rid, {}) as Dictionary
	var parent_race: String = str(rp.get("parentRaceId", "human"))
	var raw_list: Array = palette_sets.get("hairPalettes", []) as Array
	var matched: Array[Dictionary] = []
	for item_v: Variant in raw_list:
		if not (item_v is Dictionary):
			continue
		var item: Dictionary = item_v as Dictionary
		var allowed_races: Array = item.get("allowedParentRaces", []) as Array
		if allowed_races.is_empty() or allowed_races.has(parent_race):
			var d: Dictionary = item.duplicate(true)
			d["label_zh"] = str(HAIR_PALETTE_LABELS_ZH.get(str(d.get("id", "")), str(d.get("id", ""))))
			matched.append(d)
	if matched.is_empty():
		for item_v2: Variant in raw_list:
			if item_v2 is Dictionary:
				var d2: Dictionary = (item_v2 as Dictionary).duplicate(true)
				d2["label_zh"] = str(HAIR_PALETTE_LABELS_ZH.get(str(d2.get("id", "")), str(d2.get("id", ""))))
				matched.append(d2)
	return matched


func get_iris_palettes_for_race(race_id: String = "") -> Array[Dictionary]:
	var rid: String = race_id if not race_id.is_empty() else str(draft_recipe.get("raceId", "c2_rc_race_steppe_nomad_human"))
	var rp: Dictionary = _race_profiles.get(rid, {}) as Dictionary
	var parent_race: String = str(rp.get("parentRaceId", "human"))
	var raw_list: Array = palette_sets.get("eyeIrisPalettes", []) as Array
	var matched: Array[Dictionary] = []
	for item_v: Variant in raw_list:
		if not (item_v is Dictionary):
			continue
		var item: Dictionary = item_v as Dictionary
		var allowed_races: Array = item.get("allowedParentRaces", []) as Array
		if allowed_races.is_empty() or allowed_races.has(parent_race):
			var d: Dictionary = item.duplicate(true)
			d["label_zh"] = str(IRIS_PALETTE_LABELS_ZH.get(str(d.get("id", "")), str(d.get("id", ""))))
			matched.append(d)
	if matched.is_empty():
		for item_v2: Variant in raw_list:
			if item_v2 is Dictionary:
				var d2: Dictionary = (item_v2 as Dictionary).duplicate(true)
				d2["label_zh"] = str(IRIS_PALETTE_LABELS_ZH.get(str(d2.get("id", "")), str(d2.get("id", ""))))
				matched.append(d2)
	return matched


func get_dye_palette_options() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var preferred: Array[String] = [
		"steppe_blue",
		"steppe_umber",
		"steppe_crimson",
		"steppe_jade",
		"steppe_ochre",
		"freeport_harbor_navy",
		"freeport_copper_rust",
		"freeport_gilded_teal",
		"freeport_merchant_burgundy",
		"morningstar_cobalt",
	]
	for pid: String in preferred:
		if _dye_palettes_by_id.has(pid):
			var p: Dictionary = _dye_palettes_by_id[pid] as Dictionary
			out.append({
				"id": pid,
				"label_zh": str(DYE_PALETTE_LABELS_ZH.get(pid, pid)),
				"primary": str(p.get("primary", p.get("fabricPrimary", "#284c7a"))).to_lower(),
				"secondary": str(p.get("secondary", p.get("leather", "#9b2c26"))).to_lower(),
				"accent": str(p.get("accent", p.get("fabricTrim", "#d9a441"))).to_lower(),
			})
	return out


func get_preview_outfit_options() -> Array[Dictionary]:
	var presets: Dictionary = steppe_outfits.get("outfitPresets", {}) as Dictionary
	var plan_a: Dictionary = presets.get("steppe_deel_a", {}) as Dictionary
	var plan_b: Dictionary = presets.get("steppe_falconer_b", {}) as Dictionary
	return [
		{
			"id": "steppe_deel_a",
			"label_zh": str(plan_a.get("labelZh", "经典金帐游牧袍")),
			"subtitle_zh": "方案A (斜襟长袍/狐毛毡帽/分裙)",
			"default_dye": str(plan_a.get("defaultPaletteSetId", "steppe_blue")),
		},
		{
			"id": "steppe_falconer_b",
			"label_zh": str(plan_b.get("labelZh", "猎鹰骑手轻甲")),
			"subtitle_zh": "方案B (札甲马甲/狼毛披风/额环)",
			"default_dye": str(plan_b.get("defaultPaletteSetId", "steppe_umber")),
		},
		{
			"id": "none",
			"label_zh": "基础素体预览",
			"subtitle_zh": "卸下试穿服饰以检视身形与肤色",
			"default_dye": "steppe_blue",
		},
	]


func get_race_morph_bounds(race_id: String = "") -> Dictionary:
	var rid: String = race_id if not race_id.is_empty() else str(draft_recipe.get("raceId", "c2_rc_race_steppe_nomad_human"))
	var rp: Dictionary = _race_profiles.get(rid, {}) as Dictionary
	var bounds: Dictionary = rp.get("morphBounds", {}) as Dictionary
	return {
		"heightPermilleRange": bounds.get("heightPermilleRange", [HEIGHT_PERMILLE_MIN, HEIGHT_PERMILLE_MAX]),
		"shoulderPermilleRange": bounds.get("shoulderPermilleRange", [BODY_MORPH_MIN, BODY_MORPH_MAX]),
		"waistPermilleRange": bounds.get("waistPermilleRange", [BODY_MORPH_MIN, BODY_MORPH_MAX]),
		"hipPermilleRange": bounds.get("hipPermilleRange", [BODY_MORPH_MIN, BODY_MORPH_MAX]),
		"musclePermilleRange": bounds.get("musclePermilleRange", [BODY_MORPH_MIN, BODY_MORPH_MAX]),
	}


func build_default_recipe_for_race(
	race_id: String,
	p_actor_id: String = "player_hero",
	p_revision: int = 1
) -> Dictionary:
	var rid: String = race_id if _race_profiles.has(race_id) else "c2_rc_race_steppe_nomad_human"
	var rp: Dictionary = _race_profiles.get(rid, {}) as Dictionary
	var def_bp: Dictionary = (rp.get("defaultBodyProfile", {}) as Dictionary).duplicate(true)
	var rig_pid: String = str(rp.get("rigProfileId", def_bp.get("profileId", "steppe_standard")))
	var arch: String = str(def_bp.get("archetype", rp.get("defaultArchetype", "standard")))
	if arch != "petite" and arch != "standard" and arch != "stout":
		arch = "standard"

	var h_pm: int = clampi(int(round(float(def_bp.get("heightPermille", 1000)))), HEIGHT_PERMILLE_MIN, HEIGHT_PERMILLE_MAX)
	var sh_pm: int = clampi(int(round(float(def_bp.get("shoulderPermille", 1000)))), BODY_MORPH_MIN, BODY_MORPH_MAX)
	var wa_pm: int = clampi(int(round(float(def_bp.get("waistPermille", 1000)))), BODY_MORPH_MIN, BODY_MORPH_MAX)
	var hip_pm: int = clampi(int(round(float(def_bp.get("hipPermille", 1000)))), BODY_MORPH_MIN, BODY_MORPH_MAX)
	var mu_pm: int = clampi(int(round(float(def_bp.get("musclePermille", 1000)))), BODY_MORPH_MIN, BODY_MORPH_MAX)

	var ref_stature_m: float = float((rp.get("referenceBodyM", {}) as Dictionary).get("stature", 1.76))
	var h_scale: float = float(h_pm) / 1000.0
	var h_cm: int = clampi(int(round(ref_stature_m * h_scale * 100.0)), HEIGHT_CM_MIN, HEIGHT_CM_MAX)

	var skins: Array[Dictionary] = get_skin_palettes_for_race(rid)
	var default_skin: Dictionary = skins[0] if not skins.is_empty() else {"id": "skin_steppe_bronze_07", "skinBase": "#c28a5e", "skinWarm": "#ad7046", "skinShadow": "#82502f"}
	if rid == "c2_rc_race_steppe_nomad_human" and _skin_palettes_by_id.has("skin_steppe_bronze_07"):
		default_skin = _skin_palettes_by_id["skin_steppe_bronze_07"] as Dictionary
	elif rid == "c2_rc_race_morningstar_human" and _skin_palettes_by_id.has("skin_warm_ochre_04"):
		default_skin = _skin_palettes_by_id["skin_warm_ochre_04"] as Dictionary

	var hairs: Array[Dictionary] = get_hair_palettes_for_race(rid)
	var default_hair: Dictionary = hairs[0] if not hairs.is_empty() else {"id": "hair_raven_black", "hairBase": "#1b1817", "hairHighlight": "#36312e", "browColor": "#181514", "beardColor": "#1f1b1a"}

	var irises: Array[Dictionary] = get_iris_palettes_for_race(rid)
	var default_iris: Dictionary = irises[0] if not irises.is_empty() else {"id": "iris_deep_amber", "irisDark": "#8f511c", "irisBright": "#d48532"}

	var ear_v: Variant = rp.get("defaultEarHornAttachmentId", "human_default")
	if rid == MYCONID_RACE_ID and _ear_horns.has(MYCONID_DEFAULT_CAP_ID):
		ear_v = MYCONID_DEFAULT_CAP_ID
	var ear_id: Variant = null if (ear_v == null or str(ear_v).strip_edges().is_empty()) else str(ear_v).strip_edges()
	var default_hair_style: String = "short_crop_01"
	if rid == "c2_rc_race_steppe_nomad_human":
		default_hair_style = "steppe_braid_03"
	elif rid == MYCONID_RACE_ID:
		default_hair_style = MYCONID_DEFAULT_HAIR_SLUG

	var rec: Dictionary = {
		"schemaVersion": SCHEMA_VERSION,
		"actorId": p_actor_id,
		"raceId": rid,
		"rigVersion": CANONICAL_RIG_VERSION,
		"rigProfileId": rig_pid,
		"bodyProfile": {
			"profileId": rig_pid,
			"archetype": arch,
			"heightPermille": h_pm,
			"shoulderPermille": sh_pm,
			"waistPermille": wa_pm,
			"hipPermille": hip_pm,
			"musclePermille": mu_pm,
		},
		"heightScale": h_scale,
		"heightCm": h_cm,
		"facePresetId": str(rp.get("defaultFacePresetId", "steppe_heroic_01")),
		"faceStyle": DEFAULT_FACE_STYLE,
		"eyeShapeId": DEFAULT_EYE_SHAPE_ID,
		"noseStyleId": DEFAULT_NOSE_STYLE_ID,
		"mouthStyleId": DEFAULT_MOUTH_STYLE_ID,
		"hairstyleId": default_hair_style,
		"eyebrowId": "straight_02",
		"beardId": "dwarf_braided_beard_01" if str(rp.get("parentRaceId", "")) == "dwarf" else null,
		"earHornAttachmentId": ear_id,
		"faceAccessoryId": null,
		"speciesAttachments": [],
		"skinToneHex": str(default_skin.get("skinBase", "#c28a5e")).to_lower(),
		"hairColorHex": str(default_hair.get("hairBase", "#1b1817")).to_lower(),
		"eyeIrisHex": str(default_iris.get("irisDark", "#8f511c")).to_lower(),
		"eyePupilStyle": str(rp.get("defaultEyePupilStyle", "round")),
		"eyebrowColorHex": str(default_hair.get("browColor", "#181514")).to_lower(),
		"tattooScarId": null,
		"marks": [],
		"paletteIds": {
			"skin": str(default_skin.get("id", "skin_steppe_bronze_07")),
			"hair": str(default_hair.get("id", "hair_raven_black")),
			"iris": str(default_iris.get("id", "iris_deep_amber")),
			"brow": "brow_match_hair",
		},
		"paletteChannels": {
			"skin_base": str(default_skin.get("skinBase", "#c28a5e")).to_lower(),
			"skin_warm": str(default_skin.get("skinWarm", "#ad7046")).to_lower(),
			"skin_shadow": str(default_skin.get("skinShadow", "#82502f")).to_lower(),
			"hair_base": str(default_hair.get("hairBase", "#1b1817")).to_lower(),
			"hair_highlight": str(default_hair.get("hairHighlight", "#36312e")).to_lower(),
			"iris_dark": str(default_iris.get("irisDark", "#8f511c")).to_lower(),
			"iris_bright": str(default_iris.get("irisBright", "#d48532")).to_lower(),
			"brow": str(default_hair.get("browColor", "#181514")).to_lower(),
			"beard": str(default_hair.get("beardColor", "#1f1b1a")).to_lower(),
		},
		"culturalWardrobeSeed": 20261221,
		"generatorVersion": 2,
		"revision": maxi(1, p_revision),
	}
	if rec["beardId"] != null:
		rec["beardColorHex"] = str(default_hair.get("beardColor", "#1f1b1a")).to_lower()
	if ear_id != null and _ear_horns.has(str(ear_id)):
		rec["speciesAttachments"] = _build_species_attachments(str(ear_id), rec)
	return rec


# ============================================================================
# Internal Catalog & Serialization Helpers
# ============================================================================

func _load_json_catalog(file_name: String, custom_dir: String = "") -> Dictionary:
	var candidates: Array[String] = []
	if not custom_dir.is_empty():
		candidates.append(custom_dir.path_join(file_name))
	var res_abs: String = ProjectSettings.globalize_path("res://")
	candidates.append(res_abs.get_base_dir().path_join("data/characters").path_join(file_name))
	candidates.append(res_abs.path_join("../data/characters").path_join(file_name))
	candidates.append("res://../data/characters/" + file_name)
	candidates.append("res://data/characters/" + file_name)
	candidates.append("data/characters/" + file_name)

	for p: String in candidates:
		if FileAccess.file_exists(p):
			var raw: String = FileAccess.get_file_as_string(p)
			if raw.is_empty():
				continue
			var parsed: Variant = JSON.parse_string(raw)
			if parsed is Dictionary:
				return parsed as Dictionary
	return {}


func _rebuild_catalog_indices() -> void:
	_race_profiles = (body_profiles.get("raceProfiles", {}) as Dictionary).duplicate(true)
	_builds = (body_profiles.get("builds", {}) as Dictionary).duplicate(true)
	_face_presets = (face_profiles.get("facePresets", {}) as Dictionary).duplicate(true)
	_eye_shapes = (face_profiles.get("eyeShapes", {}) as Dictionary).duplicate(true)
	_nose_styles = (face_profiles.get("noseStyles", {}) as Dictionary).duplicate(true)
	_mouth_styles = (face_profiles.get("mouthStyles", {}) as Dictionary).duplicate(true)
	_face_accessories = (face_profiles.get("faceAccessories", {}) as Dictionary).duplicate(true)
	_hairstyles = (face_profiles.get("hairstyles", {}) as Dictionary).duplicate(true)
	_eyebrows = (face_profiles.get("eyebrows", {}) as Dictionary).duplicate(true)
	_beards = (face_profiles.get("beards", {}) as Dictionary).duplicate(true)
	_ear_horns = (face_profiles.get("earHornAttachments", {}) as Dictionary).duplicate(true)
	_tattoo_scars = (face_profiles.get("tattooScars", {}) as Dictionary).duplicate(true)

	_extra_valid_face_ids.clear()
	for fp_v: Variant in palette_sets.get("facePresets", []) as Array:
		if fp_v is Dictionary and not str((fp_v as Dictionary).get("id", "")).is_empty():
			_extra_valid_face_ids[str((fp_v as Dictionary)["id"])] = fp_v

	_extra_valid_hair_ids.clear()
	for h_v: Variant in palette_sets.get("hairstyles", []) as Array:
		if h_v is Dictionary and not str((h_v as Dictionary).get("id", "")).is_empty():
			_extra_valid_hair_ids[str((h_v as Dictionary)["id"])] = h_v

	_extra_valid_brow_ids.clear()
	for br_v: Variant in palette_sets.get("eyebrows", []) as Array:
		if br_v is Dictionary and not str((br_v as Dictionary).get("id", "")).is_empty():
			_extra_valid_brow_ids[str((br_v as Dictionary)["id"])] = br_v

	_extra_valid_beard_ids.clear()
	for bd_v: Variant in palette_sets.get("beards", []) as Array:
		if bd_v is Dictionary and (bd_v as Dictionary).get("id", null) != null:
			_extra_valid_beard_ids[str((bd_v as Dictionary)["id"])] = bd_v

	_extra_valid_mark_ids.clear()
	for mk_v: Variant in palette_sets.get("surfaceMarks", []) as Array:
		if mk_v is Dictionary and (mk_v as Dictionary).get("id", null) != null:
			_extra_valid_mark_ids[str((mk_v as Dictionary)["id"])] = mk_v

	_mark_palettes_by_id.clear()
	for mp_v: Variant in palette_sets.get("markPalettes", []) as Array:
		if mp_v is Dictionary:
			var mpd: Dictionary = mp_v as Dictionary
			_mark_palettes_by_id[str(mpd.get("id", ""))] = mpd

	_skin_palettes_by_id.clear()
	_skin_palettes_by_hex.clear()
	for sp_v: Variant in palette_sets.get("skinPalettes", []) as Array:
		if sp_v is Dictionary:
			var spd: Dictionary = sp_v as Dictionary
			var pid: String = str(spd.get("id", ""))
			var hex: String = str(spd.get("skinBase", "")).to_lower()
			if not pid.is_empty():
				_skin_palettes_by_id[pid] = spd
			if not hex.is_empty() and not _skin_palettes_by_hex.has(hex):
				_skin_palettes_by_hex[hex] = spd
	# Register approved Steppe default hex aliases if present in steppe_outfits.json
	var steppe_a_rec: Dictionary = ((steppe_outfits.get("outfitPresets", {}) as Dictionary).get("steppe_deel_a", {}) as Dictionary).get("defaultAppearanceRecipe", {}) as Dictionary
	var steppe_skin_hex: String = str(steppe_a_rec.get("skinToneHex", "")).to_lower()
	if is_valid_hex_color(steppe_skin_hex) and not _skin_palettes_by_hex.has(steppe_skin_hex):
		_skin_palettes_by_hex[steppe_skin_hex] = {
			"id": "skin_steppe_bronze_07",
			"skinBase": steppe_skin_hex,
			"skinWarm": "#c48d66",
			"skinShadow": "#966647",
		}

	_hair_palettes_by_id.clear()
	_hair_palettes_by_hex.clear()
	for hp_v: Variant in palette_sets.get("hairPalettes", []) as Array:
		if hp_v is Dictionary:
			var hpd: Dictionary = hp_v as Dictionary
			var pid2: String = str(hpd.get("id", ""))
			var hex2: String = str(hpd.get("hairBase", "")).to_lower()
			if not pid2.is_empty():
				_hair_palettes_by_id[pid2] = hpd
			if not hex2.is_empty() and not _hair_palettes_by_hex.has(hex2):
				_hair_palettes_by_hex[hex2] = hpd
	var steppe_hair_hex: String = str(steppe_a_rec.get("hairColorHex", "")).to_lower()
	if is_valid_hex_color(steppe_hair_hex) and not _hair_palettes_by_hex.has(steppe_hair_hex):
		_hair_palettes_by_hex[steppe_hair_hex] = {
			"id": "hair_raven_black",
			"hairBase": steppe_hair_hex,
			"hairHighlight": "#3b302b",
			"browColor": steppe_hair_hex,
			"beardColor": steppe_hair_hex,
		}

	_iris_palettes_by_id.clear()
	_iris_palettes_by_hex.clear()
	for ip_v: Variant in palette_sets.get("eyeIrisPalettes", []) as Array:
		if ip_v is Dictionary:
			var ipd: Dictionary = ip_v as Dictionary
			var pid3: String = str(ipd.get("id", ""))
			var dark3: String = str(ipd.get("irisDark", "")).to_lower()
			var bright3: String = str(ipd.get("irisBright", "")).to_lower()
			if not pid3.is_empty():
				_iris_palettes_by_id[pid3] = ipd
			if not dark3.is_empty() and not _iris_palettes_by_hex.has(dark3):
				_iris_palettes_by_hex[dark3] = ipd
			if not bright3.is_empty() and not _iris_palettes_by_hex.has(bright3):
				_iris_palettes_by_hex[bright3] = ipd
	var steppe_iris_hex: String = str(steppe_a_rec.get("eyeIrisHex", "")).to_lower()
	if is_valid_hex_color(steppe_iris_hex) and not _iris_palettes_by_hex.has(steppe_iris_hex):
		_iris_palettes_by_hex[steppe_iris_hex] = {
			"id": "iris_deep_amber",
			"irisDark": steppe_iris_hex,
			"irisBright": "#d48532",
		}

	_dye_palettes_by_id.clear()
	for dp_v: Variant in palette_sets.get("regionalDyePalettes", []) as Array:
		if dp_v is Dictionary:
			var dpd: Dictionary = (dp_v as Dictionary).duplicate(true)
			var dpid: String = str(dpd.get("id", ""))
			if not dpid.is_empty():
				_dye_palettes_by_id[dpid] = dpd
	var steppe_dyes: Dictionary = steppe_outfits.get("regionalDyePalettes", {}) as Dictionary
	for sk_raw: Variant in steppe_dyes.keys():
		var sk: String = str(sk_raw)
		if steppe_dyes[sk_raw] is Dictionary:
			var merged: Dictionary = (_dye_palettes_by_id.get(sk, {}) as Dictionary).duplicate(true)
			var sd: Dictionary = steppe_dyes[sk_raw] as Dictionary
			for fk: Variant in sd.keys():
				merged[str(fk)] = sd[fk]
			merged["id"] = sk
			_dye_palettes_by_id[sk] = merged


func _commit_draft_mutation(
	next_recipe: Dictionary,
	next_build_id: String,
	next_preview: Dictionary,
	axis_name: String,
	value_tag: String
) -> Dictionary:
	if mirror_mode and (axis_name in ["race", "body_build", "height_scale", "body_morphs", "originId", "voiceId", "ear_horn"] or next_build_id != committed_build_id or not mirror_identity_intact(next_recipe)):
		return _reject("mirror_locked", "魔镜只能修改外貌")
	var norm_next: Dictionary = _normalize_recipe_dict(next_recipe)
	if axis_name in ["race", "body_build", "height_scale", "body_morphs"] and norm_next.has("wardrobe"):
		# Retain a fitting across body changes only when its authored fit remains valid.
		if not Wardrobe.validate_outfit(norm_next, norm_next.wardrobe).ok:
			norm_next.erase("wardrobe")
	var val_res: Dictionary = validate_recipe(norm_next)
	if not bool(val_res.get("ok", false)):
		return val_res

	if not _dragging or _drag_checkpoint_pending:
		_push_undo_checkpoint()
		_drag_checkpoint_pending = false
	draft_recipe = norm_next
	draft_build_id = next_build_id
	preview_wardrobe = next_preview
	preview_wardrobe["preview_only"] = true

	draft_changed.emit(get_snapshot())
	return {
		"ok": true,
		"axis": axis_name,
		"value": value_tag,
		"undo_depth": _undo_stack.size(),
		"recipe": draft_recipe.duplicate(true),
		"build_id": draft_build_id,
		"preview_wardrobe": preview_wardrobe.duplicate(true),
	}


func _push_undo_checkpoint() -> void:
	_undo_stack.append(_capture_draft_frame())
	while _undo_stack.size() > MAX_UNDO_HISTORY:
		_undo_stack.remove_at(0)
	_redo_stack.clear()


func _capture_draft_frame() -> Dictionary:
	return {
		"recipe": draft_recipe.duplicate(true),
		"build_id": draft_build_id,
		"preview_wardrobe": preview_wardrobe.duplicate(true),
	}


func _restore_draft_frame(frame: Dictionary) -> void:
	draft_recipe = (frame.get("recipe", committed_recipe) as Dictionary).duplicate(true)
	draft_build_id = str(frame.get("build_id", committed_build_id))
	preview_wardrobe = (frame.get("preview_wardrobe", committed_preview_wardrobe) as Dictionary).duplicate(true)
	preview_wardrobe["preview_only"] = true


func _apply_skin_palette_to_recipe(rec: Dictionary, pal: Dictionary) -> void:
	var base_hex: String = str(pal.get("skinBase", "#c28a5e")).to_lower()
	var warm_hex: String = str(pal.get("skinWarm", base_hex)).to_lower()
	var shad_hex: String = str(pal.get("skinShadow", warm_hex)).to_lower()
	rec["skinToneHex"] = base_hex
	var ch: Dictionary = (rec.get("paletteChannels", {}) as Dictionary).duplicate(true)
	ch["skin_base"] = base_hex
	ch["skin_warm"] = warm_hex
	ch["skin_shadow"] = shad_hex
	rec["paletteChannels"] = ch
	var pids: Dictionary = _ensure_palette_ids(rec)
	pids["skin"] = str(pal.get("id", pids.get("skin", "skin_steppe_bronze_07")))
	rec["paletteIds"] = pids


func _apply_hair_palette_to_recipe(rec: Dictionary, pal: Dictionary) -> void:
	var base_hex: String = str(pal.get("hairBase", "#1b1817")).to_lower()
	var hi_hex: String = str(pal.get("hairHighlight", base_hex)).to_lower()
	var brow_hex: String = str(pal.get("browColor", base_hex)).to_lower()
	var beard_hex: String = str(pal.get("beardColor", base_hex)).to_lower()
	rec["hairColorHex"] = base_hex
	rec["eyebrowColorHex"] = brow_hex
	if rec.get("beardId", null) != null:
		rec["beardColorHex"] = beard_hex
	var ch: Dictionary = (rec.get("paletteChannels", {}) as Dictionary).duplicate(true)
	ch["hair_base"] = base_hex
	ch["hair_highlight"] = hi_hex
	ch["brow"] = brow_hex
	ch["beard"] = beard_hex
	rec["paletteChannels"] = ch
	var pids: Dictionary = _ensure_palette_ids(rec)
	pids["hair"] = str(pal.get("id", pids.get("hair", "hair_raven_black")))
	rec["paletteIds"] = pids


func _apply_iris_palette_to_recipe(rec: Dictionary, pal: Dictionary) -> void:
	var dark_hex: String = str(pal.get("irisDark", "#8f511c")).to_lower()
	var bright_hex: String = str(pal.get("irisBright", dark_hex)).to_lower()
	rec["eyeIrisHex"] = dark_hex
	var ch: Dictionary = (rec.get("paletteChannels", {}) as Dictionary).duplicate(true)
	ch["iris_dark"] = dark_hex
	ch["iris_bright"] = bright_hex
	rec["paletteChannels"] = ch
	var pids: Dictionary = _ensure_palette_ids(rec)
	pids["iris"] = str(pal.get("id", pids.get("iris", "iris_deep_amber")))
	rec["paletteIds"] = pids


func _ensure_palette_ids(rec: Dictionary) -> Dictionary:
	var pids_v: Variant = rec.get("paletteIds", null)
	if pids_v is Dictionary and not (pids_v as Dictionary).is_empty():
		var d: Dictionary = (pids_v as Dictionary).duplicate(true)
		if not d.has("skin"):
			d["skin"] = "skin_steppe_bronze_07"
		if not d.has("hair"):
			d["hair"] = "hair_raven_black"
		if not d.has("iris"):
			d["iris"] = "iris_deep_amber"
		if not d.has("brow"):
			d["brow"] = "brow_match_hair"
		return d
	return {
		"skin": "skin_steppe_bronze_07",
		"hair": "hair_raven_black",
		"iris": "iris_deep_amber",
		"brow": "brow_match_hair",
	}


func _build_species_attachments(attachment_id: String, rec: Dictionary) -> Array:
	var spec: Dictionary = _ear_horns.get(attachment_id, {}) as Dictionary
	if spec.is_empty():
		return []
	var kind: String = str(spec.get("kind", "ear"))
	if kind != "ear" and kind != "horn" and kind != "tail" and kind != "wing" and kind != "snout" and kind != "aura":
		kind = "ear"
	var anchors: Array = spec.get("anchors", ["head.ear.L", "head.ear.R"]) as Array
	var col_hex: String = str(rec.get("skinToneHex", "#c28a5e")).to_lower()
	if kind == "horn":
		col_hex = str(rec.get("hairColorHex", "#1b1817")).to_lower()
	var out: Array = []
	for a_v: Variant in anchors:
		var a_str: String = str(a_v).strip_edges()
		if ALLOWED_ANCHORS_13.has(a_str):
			out.append({
				"id": attachment_id,
				"kind": kind,
				"anchor": a_str,
				"colorHex": col_hex,
			})
	return out


func _build_surface_mark_spec(mark_id: String) -> Dictionary:
	if _tattoo_scars.has(mark_id):
		var ts: Dictionary = _tattoo_scars[mark_id] as Dictionary
		var anchor: String = str(ts.get("anchorId", "face.cheek.L"))
		if not ALLOWED_ANCHORS_13.has(anchor):
			anchor = "face.cheek.L"
		var kind: String = str(ts.get("kind", "scar"))
		if kind != "scar" and kind != "tattoo" and kind != "freckle" and kind != "paint":
			kind = "scar"
		var cid: String = str(ts.get("colorId", "scar_healed_01"))
		var chex: String = str(ts.get("defaultColorHex", "#b47c6a")).to_lower()
		return {
			"id": mark_id,
			"kind": kind,
			"anchor": anchor,
			"colorId": cid,
			"colorHex": chex,
		}
	if _extra_valid_mark_ids.has(mark_id):
		var em: Dictionary = _extra_valid_mark_ids[mark_id] as Dictionary
		var cid2: String = str(em.get("colorId", "scar_healed_01"))
		var mp: Dictionary = _mark_palettes_by_id.get(cid2, {}) as Dictionary
		return {
			"id": mark_id,
			"kind": str(em.get("kind", "scar")),
			"anchor": str(em.get("anchor", "face.cheek.L")),
			"colorId": cid2,
			"colorHex": str(mp.get("colorHex", "#b17752")).to_lower(),
		}
	return {
		"id": mark_id,
		"kind": "scar",
		"anchor": "face.cheek.L",
		"colorId": "scar_healed_01",
		"colorHex": "#b17752",
	}


func _default_preview_wardrobe_for_race(_race_id: String) -> Dictionary:
	return {
		"outfit_id": "steppe_deel_a",
		"hat_visible": true,
		"dye_palette_id": "steppe_blue",
		"preview_only": true,
	}


func _infer_build_id_from_recipe(rec: Dictionary) -> String:
	var bp: Dictionary = rec.get("bodyProfile", {}) as Dictionary
	var arch: String = str(bp.get("archetype", "standard"))
	var h_pm: int = int(bp.get("heightPermille", 1000))
	var sh_pm: int = int(bp.get("shoulderPermille", 1000))
	if arch == "petite":
		return "petite"
	if arch == "stout":
		if h_pm >= 1110 and sh_pm <= 1100:
			return "tall"
		return "stout"
	return "standard"


func _normalize_recipe_dict(raw: Dictionary) -> Dictionary:
	var rec: Dictionary = raw.duplicate(true)
	rec["schemaVersion"] = int(rec.get("schemaVersion", SCHEMA_VERSION))
	rec["actorId"] = str(rec.get("actorId", actor_id if not actor_id.is_empty() else "player_hero"))
	rec["raceId"] = str(rec.get("raceId", "c2_rc_race_steppe_nomad_human"))
	rec["rigVersion"] = str(rec.get("rigVersion", CANONICAL_RIG_VERSION))
	if rec.has("rigProfileId") and (rec["rigProfileId"] == null or str(rec["rigProfileId"]).strip_edges().is_empty()):
		rec.erase("rigProfileId")
	if rec.has("subraceId") and (rec["subraceId"] == null or str(rec["subraceId"]).strip_edges().is_empty()):
		rec.erase("subraceId")

	var bp: Dictionary = (rec.get("bodyProfile", {}) as Dictionary).duplicate(true)
	bp["profileId"] = str(bp.get("profileId", rec.get("rigProfileId", "steppe_standard")))
	bp["archetype"] = str(bp.get("archetype", "standard"))
	bp["heightPermille"] = int(round(float(bp.get("heightPermille", 1000))))
	bp["shoulderPermille"] = int(round(float(bp.get("shoulderPermille", 1000))))
	bp["waistPermille"] = int(round(float(bp.get("waistPermille", 1000))))
	if bp.has("hipPermille") and bp["hipPermille"] != null:
		bp["hipPermille"] = int(round(float(bp["hipPermille"])))
	bp["musclePermille"] = int(round(float(bp.get("musclePermille", 1000))))
	rec["bodyProfile"] = bp

	var h_scale: float = float(rec.get("heightScale", float(bp["heightPermille"]) / 1000.0))
	rec["heightScale"] = h_scale
	rec["heightCm"] = int(round(float(rec.get("heightCm", 176))))

	rec["facePresetId"] = str(rec.get("facePresetId", "steppe_heroic_01"))
	var fs_raw: Variant = rec.get("faceStyle", DEFAULT_FACE_STYLE)
	var fs_clean: String = DEFAULT_FACE_STYLE if (fs_raw == null or str(fs_raw).strip_edges().is_empty()) else str(fs_raw).strip_edges().to_lower()
	rec["faceStyle"] = fs_clean if ALLOWED_FACE_STYLES.has(fs_clean) else DEFAULT_FACE_STYLE
	var es_raw: Variant = rec.get("eyeShapeId", DEFAULT_EYE_SHAPE_ID)
	rec["eyeShapeId"] = DEFAULT_EYE_SHAPE_ID if (es_raw == null or str(es_raw).strip_edges().is_empty()) else str(es_raw).strip_edges()
	var ns_raw: Variant = rec.get("noseStyleId", DEFAULT_NOSE_STYLE_ID)
	rec["noseStyleId"] = DEFAULT_NOSE_STYLE_ID if (ns_raw == null or str(ns_raw).strip_edges().is_empty()) else str(ns_raw).strip_edges()
	var ms_raw: Variant = rec.get("mouthStyleId", DEFAULT_MOUTH_STYLE_ID)
	rec["mouthStyleId"] = DEFAULT_MOUTH_STYLE_ID if (ms_raw == null or str(ms_raw).strip_edges().is_empty()) else str(ms_raw).strip_edges()
	if not rec.has("faceAccessoryId") or rec["faceAccessoryId"] == null or str(rec["faceAccessoryId"]).strip_edges().is_empty() or str(rec["faceAccessoryId"]).strip_edges().to_lower() == "none":
		rec["faceAccessoryId"] = null
	rec["hairstyleId"] = str(rec.get("hairstyleId", "steppe_braid_03"))
	rec["eyebrowId"] = str(rec.get("eyebrowId", "straight_02"))
	if not rec.has("beardId"):
		rec["beardId"] = null
	if not rec.has("earHornAttachmentId"):
		rec["earHornAttachmentId"] = null
	if not rec.has("tattooScarId"):
		rec["tattooScarId"] = null

	rec["skinToneHex"] = str(rec.get("skinToneHex", "#c28a5e")).to_lower()
	rec["hairColorHex"] = str(rec.get("hairColorHex", "#1b1817")).to_lower()
	rec["eyeIrisHex"] = str(rec.get("eyeIrisHex", "#8f511c")).to_lower()
	rec["eyePupilStyle"] = str(rec.get("eyePupilStyle", "round"))
	rec["eyebrowColorHex"] = str(rec.get("eyebrowColorHex", rec["hairColorHex"])).to_lower()
	if rec.has("beardColorHex"):
		if rec["beardColorHex"] == null or str(rec["beardColorHex"]).strip_edges().is_empty():
			rec.erase("beardColorHex")
		else:
			rec["beardColorHex"] = str(rec["beardColorHex"]).to_lower()

	if not (rec.get("speciesAttachments", null) is Array):
		rec["speciesAttachments"] = []
	if not (rec.get("marks", null) is Array):
		rec["marks"] = []
	if not (rec.get("paletteChannels", null) is Dictionary):
		rec["paletteChannels"] = {}

	rec["culturalWardrobeSeed"] = int(round(float(rec.get("culturalWardrobeSeed", 20261221))))
	rec["generatorVersion"] = maxi(1, int(round(float(rec.get("generatorVersion", 2)))))
	rec["revision"] = maxi(1, int(round(float(rec.get("revision", committed_revision)))))
	return rec


func _sanitize_recipe_for_rust(rec: Dictionary) -> Dictionary:
	var out: Dictionary = _normalize_recipe_dict(rec)
	if out.has("paletteIds") and out["paletteIds"] == null:
		out.erase("paletteIds")
	if out.has("beardColorHex") and out["beardColorHex"] == null:
		out.erase("beardColorHex")
	return out


func _clamp_int_range(val: int, bounds_arr: Array, hard_min: int, hard_max: int) -> int:
	var lo: int = hard_min
	var hi: int = hard_max
	if bounds_arr.size() >= 2:
		lo = maxi(hard_min, int(round(float(bounds_arr[0]))))
		hi = mini(hard_max, int(round(float(bounds_arr[1]))))
	return clampi(val, lo, hi)


func _int_within_range(val: int, bounds_arr: Array, hard_min: int, hard_max: int) -> bool:
	var lo: int = hard_min
	var hi: int = hard_max
	if bounds_arr.size() >= 2:
		lo = maxi(hard_min, int(round(float(bounds_arr[0]))))
		hi = mini(hard_max, int(round(float(bounds_arr[1]))))
	return val >= lo and val <= hi


func _reject(code: String, msg: String) -> Dictionary:
	return {
		"ok": false,
		"code": code,
		"error": msg,
	}

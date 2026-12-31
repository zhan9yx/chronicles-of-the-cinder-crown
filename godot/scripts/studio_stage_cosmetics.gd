extends RefCounted

## Reusable on a live rig with a modular, exposed neck. A caller with a
## pre-composited head must remove its own head segment first.
const FacialChannelsScript := preload("res://scripts/facial_channels.gd")
const PARTS := "res://data/studio_parts_v1.json"
const DEMOGRAPHIC_RULES_PATH := "res://../data/characters/npc_demographic_rules.v1.json"
const V7_PURE_HUMAN_RACE_IDS: Array[String] = [
	"human",
	"c2_rc_race_morningstar_human",
	"c2_rc_race_steppe_nomad_human",
]
const V7_PRESET_POOL_KEYS: Array[String] = [
	"hair_presets",
	"face_presets",
	"child_garments",
	"elder_garments",
	"common_traveler_wearables",
]
const V7_PRESET_KIND_ALIASES := {
	"hair": "hair_presets",
	"hair_preset": "hair_presets",
	"hair_presets": "hair_presets",
	"face": "face_presets",
	"face_preset": "face_presets",
	"face_presets": "face_presets",
	"child": "child_garments",
	"child_garment": "child_garments",
	"child_garments": "child_garments",
	"elder": "elder_garments",
	"elder_garment": "elder_garments",
	"elder_garments": "elder_garments",
	"common": "common_traveler_wearables",
	"traveler": "common_traveler_wearables",
	"common_traveler": "common_traveler_wearables",
	"common_traveler_wearables": "common_traveler_wearables",
}
const V7_PRESET_VALID_SEXES: Array[String] = ["male", "female", "unisex"]
const V7_PRESET_ELDER_GARMENT_COHORTS: Array[String] = ["middle_aged", "elder"]
const VARIANTS := ["hair.default", "hair.under_hat", "hair.under_helmet"]
const DEFAULT_FACE_STYLE := "sculpted_c3"
const SUPPORTED_FACE_STYLES := ["sculpted_c3", "planar_noir"]
const V7_OPTION3_STYLE := "v7_option3"
const ALL_FACE_STYLES := ["v7_option3", "sculpted_c3", "planar_noir"]
const OPTION3_VOXEL_SIZE_M := 0.0125
const DEFAULT_EYE_SHAPE := "almond_neutral_01"
const DEFAULT_NOSE_STYLE := "straight_classic_01"
const DEFAULT_MOUTH_STYLE := "balanced_neutral_01"
const OPTIONAL_SLOTS := ["beard", "ears", "eye_patch", "nose_patch", "mouth_patch", "mark_patch", "face_accessory", "species_crest"]
const Y_OFFSET_SLOTS := ["brow", "eye_patch", "nose_patch", "mouth_patch", "face_accessory", "species_crest"]
const MAX_MESH_CACHE := 64

const DRAGONBORN_RACE := "c2_rc_race_ancient_dragonborn"
const MYCONID_RACE := "c2_rc_race_sporelight_myconid_kin"
const TIEFLING_RACE := "c2_rc_race_cinder_tiefling"
const BLADEKIN_RACE := "c2_rc_race_astral_bladekin"
const AASIMAR_RACE := "c2_rc_race_dawn_aasimar"

# Canonical Prototype v7 Hybrid Final (1.25 cm, 34x38x34 canvas, Option-B sculpted face + Option-A lush hair) catalogs
const OPTION3_FACE_SHAPES := {
	"oval_balanced": "匀称鹅蛋",
	"angular_heroic": "英朗棱颌",
	"soft_round": "温润圆颜",
	"noble_slender": "清雅修颜",
	"square_sturdy": "方颌坚毅",
	"heart_delicate": "灵秀心形",
	"elven_tapered": "精灵纤颌",
	"broad_jaw": "雄阔宽颌",
}

const OPTION3_HAIRSTYLES := {
	"short_crop": "利落短发",
	"tousled_bangs": "蓬松刘海",
	"slick_back": "背梳背头",
	"side_swept": "侧分流海",
	"high_ponytail": "高束马尾",
	"twin_tails": "活力双马尾",
	"braided_crown": "盘辫花冠",
	"long_straight": "垂顺长直",
	"wavy_shoulder": "齐肩波浪",
	"bob_cut": "内扣波波",
	"raider_mohawk": "掠阵战冠",
	"wild_mane": "狂野狮鬃",
	"elven_cascades": "精灵长瀑",
	"dwarven_double_braid": "双股战辫",
	"samurai_topknot": "武士发髻",
	"half_up_ribbon": "半束绸带",
	"textured_coils": "蓬松云卷",
	"noble_curls": "贵族卷发",
	"ranger_shag": "游侠狼尾",
	"clean_shaved": "清爽光头",
	"low_side_braid": "侧垂长辫",
	"double_buns": "双丸子头",
	"undercut_quiff": "侧剃背头",
	"curtain_wolf": "中分狼尾",
}

const OPTION3_BEARDS := {
	"none": "无胡须",
	"light_stubble": "浅淡胡茬",
	"trimmed_goatee": "修整山羊须",
	"short_full": "短络腮胡",
	"ranger_beard": "游侠浓须",
	"dwarven_twin_braid": "双辫长须",
	"imperial_mustache": "帝国八字须",
	"sage_long": "贤者长须",
}

const OPTION3_EYEBROWS := {
	"pixel_dash": "像素短眉",
	"thin_arch": "纤细拱眉",
	"soft_straight": "柔和直眉",
	"sword_angled": "英挺剑眉",
	"thick_bushy": "浓密粗眉",
	"stern_low": "威严压眉",
	"high_gentle": "舒朗高眉",
	"feathered_curve": "轻羽长眉",
	"short_compact": "利落短眉",
	"faint_minimal": "淡雅隐眉",
	"split_scar": "断眉刀痕",
	"expressive_curved": "灵动弯眉",
}

const OPTION3_EYE_SHAPES := {
	"pixel_dot_2x2": "像素圆点",
	"pixel_tall_1x2": "极简竖眸",
	"pixel_narrow_3x1": "像素细目",
	"pixel_soft_3x2": "像素柔眸",
	"pixel_cheer_arc": "像素笑眼",
	"narrow_blade_4x1": "锋锐细刃",
	"fox_slanted_4x2": "狐狸丹凤",
	"stoic_heavy_4x2": "沉毅冷目",
	"weary_calm_4x2": "慵懒温目",
	"standard_almond_4x2": "经典杏眸",
	"noble_refined_4x2": "优雅长眸",
	"warm_gentle_4x2": "温润柔和",
	"rpg_luminous_4x3": "灵动RPG眸",
	"round_bright_4x3": "明澈圆眸",
	"vertical_slit_4x3": "锐利竖瞳",
	"arcane_glow_4x3": "秘法辉瞳",
}

const OPTION3_NOSES := {
	"pixel_none_minimal": "极简无鼻",
	"pixel_dot": "像素微鼻",
	"button_upturned": "翘巧圆鼻",
	"straight_classic": "经典直鼻",
	"aquiline_ridged": "俊挺鹰鼻",
	"broad_sturdy": "宽厚稳鼻",
	"long_refined": "修长清鼻",
	"short_soft": "温润短鼻",
	"noble_sharp": "凌厉尖鼻",
	"curved_hook": "苍鹰钩鼻",
}

const OPTION3_MOUTHS := {
	"pixel_line": "像素短线",
	"pixel_tiny": "像素樱点",
	"natural_thin": "自然薄唇",
	"full_sculpted": "丰润塑唇",
	"gentle_smile": "温柔浅笑",
	"stoic_flat": "沉毅抿唇",
	"smirk_corner": "自信微扬",
	"tusked_fierce": "獠牙悍唇",
	"heart_cupid": "柔心樱唇",
	"wide_warm": "爽朗阔唇",
}

const OPTION3_HAIR_COLORS := [
	{"id": "obsidian_black", "label_zh": "乌木墨黑", "base": "#242022", "hi": "#463f42", "sh": "#151214"},
	{"id": "espresso_dark", "label_zh": "浓焙深褐", "base": "#38261e", "hi": "#5c4034", "sh": "#231610"},
	{"id": "chestnut_warm", "label_zh": "暖栗棕", "base": "#663c26", "hi": "#8d583b", "sh": "#422415"},
	{"id": "walnut_brown", "label_zh": "胡桃褐", "base": "#543b2c", "hi": "#785742", "sh": "#36241a"},
	{"id": "copper_auburn", "label_zh": "赤铜棕红", "base": "#8e3e24", "hi": "#bc5c3b", "sh": "#5f2614"},
	{"id": "crimson_flame", "label_zh": "绯焰红", "base": "#9b2a2a", "hi": "#cc4545", "sh": "#661818"},
	{"id": "ginger_amber", "label_zh": "琥珀姜红", "base": "#b8642c", "hi": "#df874b", "sh": "#7f4118"},
	{"id": "honey_blonde", "label_zh": "蜜糖金", "base": "#cfa052", "hi": "#ecc479", "sh": "#997031"},
	{"id": "wheat_flaxen", "label_zh": "麦穗亚麻", "base": "#d8be7c", "hi": "#f0dda4", "sh": "#a48c52"},
	{"id": "ash_blonde", "label_zh": "灰雾浅金", "base": "#b5a68e", "hi": "#d4c7b2", "sh": "#857762"},
	{"id": "silver_mist", "label_zh": "银雾浅灰", "base": "#b8c0cb", "hi": "#dce3ec", "sh": "#848c98"},
	{"id": "snow_white", "label_zh": "霜雪纯白", "base": "#e5e8ee", "hi": "#f8faff", "sh": "#b3bac6"},
	{"id": "iron_slate", "label_zh": "铁灰岩", "base": "#5b626d", "hi": "#7e8794", "sh": "#3a3f48"},
	{"id": "midnight_indigo", "label_zh": "午夜靛蓝", "base": "#2b3759", "hi": "#485b8a", "sh": "#18213a"},
	{"id": "forest_pine", "label_zh": "松林深绿", "base": "#32573d", "hi": "#4e7c5b", "sh": "#1e3726"},
	{"id": "amethyst_dusk", "label_zh": "暮紫晶", "base": "#5e4376", "hi": "#8464a3", "sh": "#3c284e"},
]

const OPTION3_IRIS_COLORS := [
	{"id": "sapphire_blue", "label_zh": "蓝宝石", "iris": "#3882c6", "deep": "#1f4e82", "bright": "#62abf0"},
	{"id": "emerald_green", "label_zh": "翡翠绿", "iris": "#2f9960", "deep": "#1a5c38", "bright": "#58ca8a"},
	{"id": "amber_gold", "label_zh": "琥珀金", "iris": "#c98b2c", "deep": "#825214", "bright": "#f0b857"},
	{"id": "warm_hazel", "label_zh": "暖榛褐", "iris": "#8a623c", "deep": "#52371f", "bright": "#b8895e"},
	{"id": "obsidian_dark", "label_zh": "墨曜黑", "iris": "#323038", "deep": "#1a181e", "bright": "#575463"},
	{"id": "silver_mist", "label_zh": "银雾灰", "iris": "#90a0b2", "deep": "#586778", "bright": "#c2d0de"},
	{"id": "crimson_ruby", "label_zh": "赤红宝石", "iris": "#b8333b", "deep": "#731b21", "bright": "#e85d66"},
	{"id": "violet_amethyst", "label_zh": "紫晶瞳", "iris": "#7d54b8", "deep": "#4b2e78", "bright": "#aa80e6"},
	{"id": "frost_cyan", "label_zh": "冰霜青", "iris": "#4eb8d4", "deep": "#27738a", "bright": "#84e1f7"},
	{"id": "forest_jade", "label_zh": "苍林翠", "iris": "#4b7d54", "deep": "#2a4c30", "bright": "#76ab7e"},
	{"id": "copper_bronze", "label_zh": "赤铜棕", "iris": "#a85c36", "deep": "#69351b", "bright": "#d4845a"},
	{"id": "sunlit_honey", "label_zh": "晴日蜜金", "iris": "#d6a446", "deep": "#916921", "bright": "#f5cb75"},
	{"id": "twilight_indigo", "label_zh": "暮色靛蓝", "iris": "#4359a3", "deep": "#253469", "bright": "#6f86d4"},
	{"id": "rose_quartz", "label_zh": "蔷薇粉晶", "iris": "#c26c88", "deep": "#7d3d53", "bright": "#eb9ab5"},
	{"id": "arcane_teal", "label_zh": "奥术碧青", "iris": "#2ea399", "deep": "#17635c", "bright": "#5dd6cb"},
	{"id": "gilded_dragon", "label_zh": "流金龙瞳", "iris": "#e0a92b", "deep": "#946511", "bright": "#ffe074"},
]

const OPTION3_LIP_COLORS := [
	{"id": "natural_warm", "label_zh": "自然暖唇", "lip": "#c9886a", "shade": "#a3684e"},
	{"id": "rose_petal", "label_zh": "蔷薇花瓣", "lip": "#d87d7b", "shade": "#b05d5c"},
	{"id": "coral_peach", "label_zh": "珊瑚蜜桃", "lip": "#de8668", "shade": "#b5644a"},
	{"id": "muted_terracotta", "label_zh": "赤陶豆沙", "lip": "#b36b58", "shade": "#8c4e3e"},
	{"id": "berry_wine", "label_zh": "浆果红酒", "lip": "#9c4054", "shade": "#732a3a"},
	{"id": "pale_frost", "label_zh": "霜雪淡粉", "lip": "#d4a6a8", "shade": "#ad8184"},
	{"id": "dusk_plum", "label_zh": "暮色梅紫", "lip": "#8a526e", "shade": "#63374d"},
	{"id": "sunlit_nude", "label_zh": "晴光裸杏", "lip": "#d19b7b", "shade": "#ab795c"},
	{"id": "copper_bronze", "label_zh": "古铜暖褐", "lip": "#a86c52", "shade": "#804e38"},
	{"id": "crimson_royal", "label_zh": "王庭正红", "lip": "#c23b44", "shade": "#91262e"},
	{"id": "soft_pink", "label_zh": "柔雾樱粉", "lip": "#df969e", "shade": "#b8727a"},
	{"id": "ash_slate", "label_zh": "灰岩冷调", "lip": "#8b7b7d", "shade": "#66585a"},
]

const LEGACY_TO_OPT3_FACE := {
	"heartland_oval_03": "oval_balanced", "steppe_heroic_01": "angular_heroic",
	"steppe_face_02": "soft_round", "noble_aquiline_10": "noble_slender",
	"nordic_square_04": "square_sturdy", "ethereal_serene_12": "heart_delicate",
	"elven_refined_05": "elven_tapered", "hearth_broad_06": "broad_jaw",
	"coastal_angular_07": "angular_heroic", "noble_chiseled_08": "noble_slender",
	"veteran_weathered_09": "square_sturdy", "rugged_frontier_11": "broad_jaw",
}

const LEGACY_TO_OPT3_HAIR := {
	"short_crop_01": "short_crop", "high_ponytail_02": "high_ponytail",
	"steppe_braid_03": "tousled_bangs", "shoulder_waves_04": "wavy_shoulder",
	"topknot_bun_05": "samurai_topknot", "twin_braids_06": "twin_tails",
	"shaved_close_07": "clean_shaved", "ranger_swept_08": "ranger_shag",
	"braided_crown_09": "braided_crown", "coiled_afro_10": "textured_coils",
	"noble_ringlets_11": "noble_curls", "asymmetric_undercut_12": "side_swept",
	"orc_bone_topknot_13": "raider_mohawk", "drow_silver_braids_14": "elven_cascades",
	"elder_receding_15": "slick_back",
}

const LEGACY_TO_OPT3_BEARD := {
	"none": "none", "stubble_shadow_04": "light_stubble",
	"steppe_mustache_goatee_02": "trimmed_goatee", "noble_vandyke_10": "trimmed_goatee",
	"short_trimmed_01": "short_full", "chin_curtain_05": "short_full",
	"full_ranger_03": "ranger_beard", "alpine_hermit_11": "ranger_beard",
	"dwarf_braided_beard_01": "dwarven_twin_braid", "dwarf_twin_braids_08": "dwarven_twin_braid",
	"mutton_chops_07": "imperial_mustache", "sea_captain_fork_06": "imperial_mustache",
	"sage_long_beard_09": "sage_long",
}

const LEGACY_TO_OPT3_BROW := {
	"arched_refined_01": "thin_arch", "straight_02": "soft_straight",
	"thick_veteran_03": "thick_bushy", "soft_slender_05": "high_gentle",
	"stern_angled_04": "sword_angled", "bushy_sage_06": "thick_bushy",
	"scar_split_07": "split_scar", "sharp_elven_08": "feathered_curve",
	"balanced_arch": "thin_arch", "heroic_straight": "sword_angled",
	"thick_bold": "thick_bushy", "gentle_soft": "soft_straight",
	"sharp_angled": "sword_angled", "slender_high": "high_gentle",
	"bushy_rugged": "thick_bushy", "knitted_stern": "stern_low",
	"feathered_elven": "feathered_curve",
}

const LEGACY_TO_OPT3_EYE := {
	"almond_neutral_01": "standard_almond_4x2", "phoenix_upturned_02": "fox_slanted_4x2",
	"deep_hooded_03": "stoic_heavy_4x2", "wide_bright_04": "rpg_luminous_4x3",
	"narrow_hawk_05": "vertical_slit_4x3", "soft_droop_06": "weary_calm_4x2",
	"heroic_almond": "standard_almond_4x2", "gentle_round": "round_bright_4x3",
	"sharp_fox": "fox_slanted_4x2", "stoic_narrow": "stoic_heavy_4x2",
	"bright_wide": "rpg_luminous_4x3", "noble_elven": "noble_refined_4x2",
	"fierce_slit": "vertical_slit_4x3", "warm_droop": "weary_calm_4x2",
	"arcane_luminous": "arcane_glow_4x3", "draconic_gold": "vertical_slit_4x3",
}

const LEGACY_TO_OPT3_NOSE := {
	"straight_classic_01": "straight_classic", "aquiline_bridge_02": "aquiline_ridged",
	"broad_hearth_03": "broad_sturdy", "upturned_button_04": "button_upturned",
	"long_refined_05": "long_refined", "veteran_ridge_06": "curved_hook",
	"balanced_straight": "straight_classic", "small_button": "button_upturned",
	"noble_aquiline": "aquiline_ridged", "upturned_petite": "button_upturned",
	"long_slender": "long_refined", "rugged_bridge": "curved_hook",
	"flat_soft": "short_soft",
}

const LEGACY_TO_OPT3_MOUTH := {
	"balanced_neutral_01": "natural_thin", "full_warm_02": "full_sculpted",
	"firm_stoic_03": "stoic_flat", "slight_smirk_04": "smirk_corner",
	"fanged_orcish_05": "tusked_fierce", "delicate_bow_06": "heart_cupid",
	"neutral_natural": "natural_thin", "confident_smirk": "smirk_corner",
	"full_soft": "full_sculpted", "firm_stoic": "stoic_flat",
	"petite_rose": "heart_cupid",
}

const GRID_W := 34
const GRID_H := 38
const GRID_D := 34
const CX := 17.0
const Y_BASE := 8
const Z_BACK := 11
const Z_FACE := 26

static var _catalog := {}
static var _style_parts := {}
static var _hero := {}
static var _face_offsets := {}
static var _style_face_offsets := {}
static var _meta_loaded := false
static var _catalog_keys: Array = []
static var _style_part_keys := {}
static var _v7_preset_rules_loaded := false
static var _v7_preset_pools := {}
static var _v7_preset_index := {}
var _meshes := {}


static func clear_static_cache() -> void:
	_catalog.clear()
	_style_parts.clear()
	_hero.clear()
	_face_offsets.clear()
	_style_face_offsets.clear()
	_meta_loaded = false
	_catalog_keys.clear()
	_style_part_keys.clear()
	_v7_preset_rules_loaded = false
	_v7_preset_pools.clear()
	_v7_preset_index.clear()


## Releases heavy base64-GLB parts payloads (~5.7 MB raw JSON -> ~15+ MB GDScript heap)
## when Studio Customizer is closed / during normal world gameplay, while keeping
## lightweight key indexes, face offsets, and V7 preset tables intact.
## Any future Studio access lazily reloads only the requested section on demand.
static func release_non_essential_parts_cache() -> Dictionary:
	var released_catalog: int = _catalog.size()
	var released_styles: int = _style_parts.size()
	var had_hero: bool = not _hero.is_empty()
	_catalog.clear()
	_style_parts.clear()
	_hero.clear()
	return {
		"released_catalog_parts": released_catalog,
		"released_style_buckets": released_styles,
		"released_hero": had_hero,
	}


static func get_static_cache_stats() -> Dictionary:
	return {
		"meta_loaded": _meta_loaded,
		"catalog_entries": _catalog.size(),
		"style_part_buckets": _style_parts.size(),
		"hero_loaded": not _hero.is_empty(),
		"catalog_key_count": _catalog_keys.size(),
		"v7_presets_loaded": _v7_preset_rules_loaded,
	}


static func _read_parts_bundle() -> Dictionary:
	var raw_parts: String = FileAccess.get_file_as_string(PARTS)
	var data: Variant = JSON.parse_string(raw_parts)
	raw_parts = ""
	if not (data is Dictionary) or int((data as Dictionary).get("version", 0)) != 1:
		return {}
	return data as Dictionary


static func _populate_lightweight_meta(data: Dictionary) -> void:
	if _meta_loaded:
		return
	_face_offsets = data.get("faceOffsets", {})
	_style_face_offsets = data.get("styleFaceOffsets", {})
	var parts_v: Variant = data.get("parts", {})
	_catalog_keys = (parts_v as Dictionary).keys() if parts_v is Dictionary else []
	_style_part_keys.clear()
	var sp_v: Variant = data.get("styleParts", {})
	if sp_v is Dictionary:
		for style_name: Variant in (sp_v as Dictionary).keys():
			var bucket: Variant = (sp_v as Dictionary)[style_name]
			_style_part_keys[str(style_name)] = (bucket as Dictionary).keys() if bucket is Dictionary else []
	_meta_loaded = not _catalog_keys.is_empty()


static func _ensure_meta_loaded() -> bool:
	if _meta_loaded:
		return true
	var data: Dictionary = _read_parts_bundle()
	if data.is_empty():
		return false
	_populate_lightweight_meta(data)
	return _meta_loaded


static func _ensure_hero_loaded() -> bool:
	if not _hero.is_empty():
		return true
	var data: Dictionary = _read_parts_bundle()
	if data.is_empty():
		return false
	_populate_lightweight_meta(data)
	_hero = data.get("hero", {})
	return not _hero.is_empty()


static func _ensure_catalog_loaded() -> bool:
	if not _catalog.is_empty():
		return true
	var data: Dictionary = _read_parts_bundle()
	if data.is_empty():
		return false
	_populate_lightweight_meta(data)
	_catalog = data.get("parts", {})
	if _hero.is_empty():
		_hero = data.get("hero", {})
	return not _catalog.is_empty()


static func _ensure_style_parts_loaded(style: String) -> bool:
	var clean_style: String = _normalize_face_style(style)
	if clean_style == DEFAULT_FACE_STYLE:
		return _ensure_catalog_loaded()
	if _style_parts.has(clean_style):
		return not (_style_parts[clean_style] as Dictionary).is_empty()
	if _meta_loaded and not _style_part_keys.has(clean_style):
		_style_parts[clean_style] = {}
		return false
	var data: Dictionary = _read_parts_bundle()
	if data.is_empty():
		return false
	_populate_lightweight_meta(data)
	var all_styles: Variant = data.get("styleParts", {})
	if all_styles is Dictionary and (all_styles as Dictionary).has(clean_style):
		var bucket_v: Variant = (all_styles as Dictionary)[clean_style]
		_style_parts[clean_style] = bucket_v if bucket_v is Dictionary else {}
		return not (_style_parts[clean_style] as Dictionary).is_empty()
	_style_parts[clean_style] = {}
	return false


static func _ensure_loaded() -> bool:
	return _ensure_meta_loaded()


static func _ensure_v7_presets_loaded() -> bool:
	if _v7_preset_rules_loaded:
		return not _v7_preset_index.is_empty()
	_v7_preset_pools.clear()
	_v7_preset_index.clear()
	var rules: Dictionary = {}
	for candidate: String in [
		ProjectSettings.globalize_path(DEMOGRAPHIC_RULES_PATH),
		ProjectSettings.globalize_path(DEMOGRAPHIC_RULES_PATH.replace("res://../", "res://")),
		DEMOGRAPHIC_RULES_PATH,
		DEMOGRAPHIC_RULES_PATH.replace("res://../", "res://"),
	]:
		if FileAccess.file_exists(candidate):
			var raw_rules: String = FileAccess.get_file_as_string(candidate)
			var parsed: Variant = JSON.parse_string(raw_rules)
			raw_rules = ""
			if parsed is Dictionary:
				rules = parsed as Dictionary
				break
	var section: Dictionary = rules.get("v7_pure_human_presets", {}) as Dictionary
	for pool_key: String in V7_PRESET_POOL_KEYS:
		var bucket: Array[Dictionary] = []
		for raw_item: Variant in (section.get(pool_key, []) as Array):
			if not (raw_item is Dictionary):
				continue
			var item: Dictionary = raw_item as Dictionary
			var iid: String = str(item.get("id", "")).strip_edges()
			if iid.is_empty():
				continue
			item["_pool_key"] = pool_key
			bucket.append(item)
			_v7_preset_index[iid] = item
		_v7_preset_pools[pool_key] = bucket
	_v7_preset_rules_loaded = true
	return not _v7_preset_index.is_empty()


static func is_pure_human_race(race_id: String) -> bool:
	var low: String = race_id.strip_edges().to_lower()
	return not low.is_empty() and V7_PURE_HUMAN_RACE_IDS.has(low)


static func _is_v7_preset_sex_allowed(allowed_sexes: Array, sex_id: String) -> bool:
	var clean_sex: String = sex_id.strip_edges().to_lower()
	if allowed_sexes.is_empty() or clean_sex.is_empty():
		return false
	for sv: Variant in allowed_sexes:
		if str(sv).strip_edges().to_lower() == clean_sex:
			return true
	if allowed_sexes.size() == 1 and str(allowed_sexes[0]).strip_edges().to_lower() == "unisex":
		return V7_PRESET_VALID_SEXES.has(clean_sex)
	return false


static func get_v7_pure_human_preset_entry(item_id: String) -> Dictionary:
	var clean_id: String = item_id.strip_edges()
	if clean_id.is_empty() or not _ensure_v7_presets_loaded():
		return {}
	if not _v7_preset_index.has(clean_id):
		return {}
	return (_v7_preset_index[clean_id] as Dictionary).duplicate(true)


static func is_v7_pure_human_preset_allowed(
	item_id: String,
	race_id: String,
	sex_id: String,
	age_cohort_id: String
) -> bool:
	if not is_pure_human_race(race_id):
		return false
	var entry: Dictionary = get_v7_pure_human_preset_entry(item_id)
	if entry.is_empty():
		return false
	var allowed_races: Array = entry.get("allowed_races", []) as Array
	if allowed_races.size() != 1 or str(allowed_races[0]).strip_edges().to_lower() != "human":
		return false
	var clean_sex: String = sex_id.strip_edges().to_lower()
	var clean_cohort: String = age_cohort_id.strip_edges().to_lower()
	if clean_cohort.is_empty():
		return false
	if not _is_v7_preset_sex_allowed(entry.get("allowed_sexes", []) as Array, clean_sex):
		return false
	var cohort_ok := false
	for cv: Variant in (entry.get("allowed_age_cohorts", []) as Array):
		if str(cv).strip_edges().to_lower() == clean_cohort:
			cohort_ok = true
			break
	if not cohort_ok:
		return false
	if str(entry.get("slot", "")).strip_edges().to_lower() == "facial_hair" and (clean_cohort == "child" or clean_sex == "female"):
		return false
	var pool_key: String = str(entry.get("_pool_key", ""))
	if pool_key == "child_garments" and clean_cohort != "child":
		return false
	if pool_key == "elder_garments" and not V7_PRESET_ELDER_GARMENT_COHORTS.has(clean_cohort):
		return false
	return true


static func get_v7_pure_human_presets(
	race_id: String,
	sex_id: String,
	age_cohort_id: String,
	kind: String = ""
) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if not is_pure_human_race(race_id) or not _ensure_v7_presets_loaded():
		return out
	var clean_kind: String = kind.strip_edges().to_lower()
	var target_pools: Array[String] = []
	var slot_filter := ""
	if clean_kind.is_empty() or clean_kind == "all":
		target_pools = V7_PRESET_POOL_KEYS.duplicate()
	elif V7_PRESET_KIND_ALIASES.has(clean_kind):
		target_pools.append(str(V7_PRESET_KIND_ALIASES[clean_kind]))
	else:
		target_pools = V7_PRESET_POOL_KEYS.duplicate()
		slot_filter = clean_kind
	for pool_key: String in target_pools:
		var bucket: Array = _v7_preset_pools.get(pool_key, []) as Array
		for entry_v: Variant in bucket:
			var entry: Dictionary = entry_v as Dictionary
			if not slot_filter.is_empty() and str(entry.get("slot", "")).strip_edges().to_lower() != slot_filter:
				continue
			if is_v7_pure_human_preset_allowed(str(entry.get("id", "")), race_id, sex_id, age_cohort_id):
				var copy: Dictionary = entry.duplicate(true)
				copy.erase("_pool_key")
				out.append(copy)
	return out


static func is_v7_common_traveler_wearable(item_id: String) -> bool:
	var entry: Dictionary = get_v7_pure_human_preset_entry(item_id)
	return str(entry.get("_pool_key", "")) == "common_traveler_wearables"


static func hero_source() -> Dictionary:
	if not _ensure_hero_loaded():
		return {}
	return _hero


static func part_keys() -> Array:
	if not _ensure_meta_loaded():
		return []
	return _catalog_keys.duplicate()


static func supported_face_styles() -> Array:
	return SUPPORTED_FACE_STYLES.duplicate()


static func all_face_styles() -> Array:
	return ALL_FACE_STYLES.duplicate()


static func is_v7_option3(raw: Variant) -> bool:
	return raw != null and str(raw).strip_edges().to_lower() == V7_OPTION3_STYLE


static func style_part_keys(face_style: String) -> Array:
	if not _ensure_meta_loaded():
		return []
	var style := _normalize_face_style(face_style)
	if style == DEFAULT_FACE_STYLE:
		return _catalog_keys.duplicate()
	var bucket: Variant = _style_part_keys.get(style, [])
	return (bucket as Array).duplicate() if bucket is Array else []


static func _normalize_face_style(raw: Variant) -> String:
	if raw == null:
		return DEFAULT_FACE_STYLE
	var clean := str(raw).strip_edges().to_lower()
	if clean == V7_OPTION3_STYLE:
		return V7_OPTION3_STYLE
	return clean if clean in SUPPORTED_FACE_STYLES else DEFAULT_FACE_STYLE


static func face_y_offset_v(face_id: String, face_style: String = DEFAULT_FACE_STYLE) -> int:
	if not _ensure_meta_loaded():
		return 0
	var style := _normalize_face_style(face_style)
	if style == V7_OPTION3_STYLE:
		return 0
	var table: Dictionary = _face_offsets
	if style != DEFAULT_FACE_STYLE and _style_face_offsets.has(style):
		table = _style_face_offsets.get(style, {})
	var entry: Variant = table.get(face_id, {})
	if entry is Dictionary:
		return int((entry as Dictionary).get("yOffsetV", 0))
	return 0


static func _clean_optional_id(raw: Variant) -> String:
	if raw == null:
		return ""
	var text := str(raw).strip_edges()
	if text.is_empty() or text.to_lower() == "none":
		return ""
	return text


static func find_option3_hair_color(id_or_hex: String) -> Dictionary:
	var key := id_or_hex.strip_edges().to_lower()
	for entry: Dictionary in OPTION3_HAIR_COLORS:
		if str(entry["id"]) == key or str(entry["base"]).to_lower() == key:
			return entry
	return OPTION3_HAIR_COLORS[2]


static func find_option3_iris_color(id_or_hex: String) -> Dictionary:
	var key := id_or_hex.strip_edges().to_lower()
	for entry: Dictionary in OPTION3_IRIS_COLORS:
		if str(entry["id"]) == key or str(entry["iris"]).to_lower() == key:
			return entry
	return OPTION3_IRIS_COLORS[0]


static func find_option3_lip_color(id_or_hex: String) -> Dictionary:
	var key := id_or_hex.strip_edges().to_lower()
	for entry: Dictionary in OPTION3_LIP_COLORS:
		if str(entry["id"]) == key or str(entry["lip"]).to_lower() == key:
			return entry
	return OPTION3_LIP_COLORS[0]


static func resolve_option3_spec(recipe: Dictionary) -> Dictionary:
	var bundle: Dictionary = recipe.get("option3Presets", {}) as Dictionary if recipe.get("option3Presets") is Dictionary else {}
	var face_raw := str(bundle.get("faceShapeId", recipe.get("facePresetId", "oval_balanced")))
	var face_id := face_raw if OPTION3_FACE_SHAPES.has(face_raw) else str(LEGACY_TO_OPT3_FACE.get(face_raw, "oval_balanced"))
	var hair_raw := str(bundle.get("hairstyleId", recipe.get("hairstyleId", "tousled_bangs")))
	var hair_id := hair_raw if OPTION3_HAIRSTYLES.has(hair_raw) else str(LEGACY_TO_OPT3_HAIR.get(hair_raw, "tousled_bangs"))
	var beard_val: Variant = bundle.get("beardId", recipe.get("beardId", "none"))
	var beard_raw := "none" if beard_val == null else str(beard_val)
	var beard_id := beard_raw if OPTION3_BEARDS.has(beard_raw) else str(LEGACY_TO_OPT3_BEARD.get(beard_raw, "none"))
	var brow_raw := str(bundle.get("eyebrowId", recipe.get("eyebrowId", "soft_straight")))
	var brow_id := brow_raw if OPTION3_EYEBROWS.has(brow_raw) else str(LEGACY_TO_OPT3_BROW.get(brow_raw, "soft_straight"))
	var eye_raw := str(bundle.get("eyeShapeId", recipe.get("eyeShapeId", "standard_almond_4x2")))
	var eye_id := eye_raw if OPTION3_EYE_SHAPES.has(eye_raw) else str(LEGACY_TO_OPT3_EYE.get(eye_raw, "standard_almond_4x2"))
	var nose_raw := str(bundle.get("noseStyleId", recipe.get("noseStyleId", "straight_classic")))
	var nose_id := nose_raw if OPTION3_NOSES.has(nose_raw) else str(LEGACY_TO_OPT3_NOSE.get(nose_raw, "straight_classic"))
	var mouth_raw := str(bundle.get("mouthStyleId", recipe.get("mouthStyleId", "natural_thin")))
	var mouth_id := mouth_raw if OPTION3_MOUTHS.has(mouth_raw) else str(LEGACY_TO_OPT3_MOUTH.get(mouth_raw, "natural_thin"))
	var expr_id := FacialChannelsScript.normalize_option3_expression(str(bundle.get("expressionId", recipe.get("expressionId", "neutral"))))
	var blink_stage := clampi(int(bundle.get("blinkStage", recipe.get("blinkStage", 0))), 0, 3)

	var skin_hex := str(bundle.get("skinToneHex", recipe.get("skinToneHex", "#dfb18b")))
	var hair_pal := find_option3_hair_color(str(bundle.get("hairColorId", recipe.get("hairColorHex", "chestnut_warm"))))
	var hair_hex := str(bundle.get("hairColorHex", recipe.get("hairColorHex", hair_pal["base"])))
	if bundle.has("hairColorId") and not bundle.has("hairColorHex"):
		hair_hex = str(hair_pal["base"])
	var iris_pal := find_option3_iris_color(str(bundle.get("irisColorId", recipe.get("eyeIrisHex", "sapphire_blue"))))
	var iris_hex := str(bundle.get("eyeIrisHex", recipe.get("eyeIrisHex", iris_pal["iris"])))
	if bundle.has("irisColorId") and not bundle.has("eyeIrisHex"):
		iris_hex = str(iris_pal["iris"])
	var lip_pal := find_option3_lip_color(str(bundle.get("lipColorId", recipe.get("lipPaletteId", recipe.get("lipColorHex", "natural_warm")))))
	var lip_hex := str(bundle.get("lipColorHex", recipe.get("lipColorHex", lip_pal["lip"])))
	if bundle.has("lipColorId") and not bundle.has("lipColorHex"):
		lip_hex = str(lip_pal["lip"])
	var ear_raw := _clean_optional_id(recipe.get("earHornAttachmentId", null))
	var pointed_ears := bool(bundle.get("pointedEars", false)) or ear_raw.contains("elf") or face_id == "elven_tapered"

	return {
		"face_shape": face_id,
		"hairstyle": hair_id,
		"beard": beard_id,
		"eyebrow": brow_id,
		"eye_shape": eye_id,
		"nose": nose_id,
		"mouth": mouth_id,
		"expression": expr_id,
		"blink_stage": blink_stage,
		"skin_hex": skin_hex,
		"hair_hex": hair_hex,
		"hair_hi_hex": str(hair_pal["hi"]),
		"hair_sh_hex": str(hair_pal["sh"]),
		"iris_hex": iris_hex,
		"iris_deep_hex": str(iris_pal["deep"]),
		"iris_bright_hex": str(iris_pal["bright"]),
		"lip_hex": lip_hex,
		"lip_shade_hex": str(lip_pal["shade"]),
		"pointed_ears": pointed_ears,
	}


func _catalog_entry(key: String, face_style: String) -> Dictionary:
	var clean_style: String = _normalize_face_style(face_style)
	if clean_style != DEFAULT_FACE_STYLE:
		if _ensure_style_parts_loaded(clean_style) and _style_parts.has(clean_style):
			var bucket: Dictionary = _style_parts.get(clean_style, {})
			if bucket.has(key):
				return bucket.get(key, {})
	if not _ensure_catalog_loaded():
		return {}
	return _catalog.get(key, {})


func _geometry(key: String, face_style: String = DEFAULT_FACE_STYLE) -> Dictionary:
	var cache_key := face_style + "::" + key
	if _meshes.has(cache_key):
		return _meshes[cache_key]
	var entry: Dictionary = _catalog_entry(key, face_style)
	var expected := int(entry.get("bytes", 0))
	if expected <= 0 or expected > 8 * 1024 * 1024:
		return {}
	var packed := Marshalls.base64_to_raw(entry.glb)
	var raw := packed.decompress(expected, FileAccess.COMPRESSION_GZIP)
	var doc := GLTFDocument.new()
	var state := GLTFState.new()
	if raw.size() != expected or doc.append_from_buffer(raw, "", state) != OK:
		return {}
	var root := doc.generate_scene(state)
	if not root:
		return {}
	var pieces := {}
	for node: MeshInstance3D in root.find_children("*", "MeshInstance3D", true, false):
		pieces[str(node.name)] = node.mesh
	if root is MeshInstance3D:
		pieces[str(root.name)] = root.mesh
	root.free()
	if _meshes.size() >= MAX_MESH_CACHE:
		_meshes.erase(_meshes.keys()[0])
	_meshes[cache_key] = pieces
	return pieces


static func _material_for_channel(channel: String) -> StandardMaterial3D:
	var mat := StandardMaterial3D.new()
	mat.vertex_color_use_as_albedo = true
	mat.metallic = 0.0
	match channel:
		"eye_cornea", "eye_iris":
			mat.roughness = 0.20
		"brass_metal", "forged_metal":
			mat.roughness = 0.30
			mat.metallic = 0.85
		"glaze_gem":
			mat.roughness = 0.14
			mat.metallic = 0.15
		"hair_strand":
			mat.roughness = 0.72
		"silk_trim":
			mat.roughness = 0.60
		"tanned_leather":
			mat.roughness = 0.68
		"bone_horn":
			mat.roughness = 0.52
		"wood_bow":
			mat.roughness = 0.72
		"fur":
			mat.roughness = 0.84
		_:
			mat.roughness = 0.77
	return mat


# ============================================================================
# Prototype v7 + Option 3 (1.25 cm) Live Procedural Voxel Head Mesher
# ============================================================================

static func _idx(x: int, y: int, z: int) -> int:
	return x + y * GRID_W + z * GRID_W * GRID_H


static func _vox_set(cells: PackedInt32Array, colors: PackedColorArray, channels: PackedStringArray, active: PackedInt32Array, x: int, y: int, z: int, col: Color, ch: String) -> void:
	if x < 0 or x >= GRID_W or y < 0 or y >= GRID_H or z < 0 or z >= GRID_D:
		return
	var i := _idx(x, y, z)
	var existing := cells[i]
	if existing == 0:
		var slot := colors.size() + 1
		colors.append(col)
		channels.append(ch)
		cells[i] = slot
		active.append(i)
	else:
		colors[existing - 1] = col
		channels[existing - 1] = ch


static func _vox_clear(cells: PackedInt32Array, x: int, y: int, z: int) -> void:
	if x < 0 or x >= GRID_W or y < 0 or y >= GRID_H or z < 0 or z >= GRID_D:
		return
	cells[_idx(x, y, z)] = 0


static func _vox_get(cells: PackedInt32Array, x: int, y: int, z: int) -> int:
	if x < 0 or x >= GRID_W or y < 0 or y >= GRID_H or z < 0 or z >= GRID_D:
		return 0
	return cells[_idx(x, y, z)]


static func _fill_box(cells: PackedInt32Array, colors: PackedColorArray, channels: PackedStringArray, active: PackedInt32Array, x0: int, y0: int, z0: int, x1: int, y1: int, z1: int, col: Color, ch: String) -> void:
	var ax0 := maxi(0, mini(x0, x1))
	var ax1 := mini(GRID_W - 1, maxi(x0, x1))
	var ay0 := maxi(0, mini(y0, y1))
	var ay1 := mini(GRID_H - 1, maxi(y0, y1))
	var az0 := maxi(0, mini(z0, z1))
	var az1 := mini(GRID_D - 1, maxi(z0, z1))
	for y in range(ay0, ay1 + 1):
		for z in range(az0, az1 + 1):
			for x in range(ax0, ax1 + 1):
				_vox_set(cells, colors, channels, active, x, y, z, col, ch)


static func _clear_box(cells: PackedInt32Array, x0: int, y0: int, z0: int, x1: int, y1: int, z1: int) -> void:
	var ax0 := maxi(0, mini(x0, x1))
	var ax1 := mini(GRID_W - 1, maxi(x0, x1))
	var ay0 := maxi(0, mini(y0, y1))
	var ay1 := mini(GRID_H - 1, maxi(y0, y1))
	var az0 := maxi(0, mini(z0, z1))
	var az1 := mini(GRID_D - 1, maxi(z0, z1))
	for y in range(ay0, ay1 + 1):
		for z in range(az0, az1 + 1):
			for x in range(ax0, ax1 + 1):
				cells[_idx(x, y, z)] = 0


static func _shift_temp_color(col: Color, warm_amt: float) -> Color:
	if warm_amt >= 0.0:
		return Color(
			clampf(col.r + (20.0 / 255.0) * warm_amt, 0.0, 1.0),
			clampf(col.g + (9.0 / 255.0) * warm_amt, 0.0, 1.0),
			clampf(col.b - (9.0 / 255.0) * warm_amt, 0.0, 1.0),
			1.0
		)
	var c := -warm_amt
	return Color(
		clampf(col.r - (10.0 / 255.0) * c, 0.0, 1.0),
		clampf(col.g - (5.0 / 255.0) * c, 0.0, 1.0),
		clampf(col.b + (15.0 / 255.0) * c, 0.0, 1.0),
		1.0
	)


static func _shade_color(col: Color, factor: float) -> Color:
	return Color(
		clampf(col.r * factor, 0.0, 1.0),
		clampf(col.g * factor, 0.0, 1.0),
		clampf(col.b * factor, 0.0, 1.0),
		1.0
	)


static func _color_luma(col: Color) -> float:
	return 0.2126 * col.r + 0.7152 * col.g + 0.0722 * col.b


static func _derive_harmonized_facial_colors(skin: Color, hair_base: Color) -> Dictionary:
	# Hair-luminance harmonized eyebrow & lash derivation (eliminates harsh black bars on light/red/silver hair)
	var hair_lum := _color_luma(hair_base)
	var brow_main: Color
	if hair_lum > 0.62:
		brow_main = _shade_color(hair_base, 0.70).lerp(_shade_color(skin, 0.62), 0.28)
	elif hair_lum > 0.40:
		brow_main = _shade_color(hair_base, 0.70).lerp(Color("#6b4728"), 0.24)
	elif hair_lum > 0.20:
		brow_main = _shade_color(hair_base, 0.76)
	else:
		brow_main = hair_base.lerp(Color("#2b201b"), 0.35)
	var brow_soft := brow_main.lerp(skin, 0.42)
	var lash_col := brow_main.lerp(Color("#261a17"), 0.30 if hair_lum > 0.45 else 0.46)
	var skin_shade := _shift_temp_color(_shade_color(skin, 0.88), 0.12)
	var skin_deep := _shift_temp_color(_shade_color(skin, 0.80), 0.08)
	var skin_hi := skin.lerp(Color("#fff5e8"), 0.15)
	# Scale-invariant warm subsurface ambient occlusion under overhanging chin & upper neck (~19% luma drop)
	var sub_chin_ao := Color(
		clampf(skin.r * 0.80 * 1.035, 0.0, 1.0),
		clampf(skin.g * 0.80 * 0.985, 0.0, 1.0),
		clampf(skin.b * 0.80 * 0.945, 0.0, 1.0),
		1.0
	)
	var neck_clavicle := Color(
		clampf(skin.r * 0.90 * 1.018, 0.0, 1.0),
		clampf(skin.g * 0.90 * 0.992, 0.0, 1.0),
		clampf(skin.b * 0.90 * 0.972, 0.0, 1.0),
		1.0
	)
	var lid_crease := skin.lerp(skin_shade, 0.48)
	return {
		"brow_main": brow_main,
		"brow_soft": brow_soft,
		"lash_col": lash_col,
		"skin_shade": skin_shade,
		"skin_deep": skin_deep,
		"skin_hi": skin_hi,
		"sub_chin_ao": sub_chin_ao,
		"neck_clavicle": neck_clavicle,
		"lid_crease": lid_crease,
	}


static func _smoothstep(e0: float, e1: float, x: float) -> float:
	var denom := e1 - e0
	if absf(denom) < 0.0001:
		return 0.0
	var t := clampf((x - e0) / denom, 0.0, 1.0)
	return t * t * (3.0 - 2.0 * t)


static func _hair_strand_shade(base: Color, hi: Color, sh: Color, x: int, y: int, z: int) -> Color:
	# Option-A lush smooth macro lock ribbon + curved crown sheen halo + cool nape depth (ZERO speckle/checkerboard)
	var warm_hi := _shift_temp_color(hi, 0.25)
	var cool_sh := _shift_temp_color(sh, -0.22)
	var ly := float(y - Y_BASE)
	var lock_ribbon := sin((float(x) - CX) * 0.62) * 0.5 + 0.5
	var halo_band := absf(ly - 19.6 + absf(float(x) - CX) * 0.10 - (float(z) - 18.0) * 0.10)
	var halo := _smoothstep(2.6, 0.3, halo_band) * (0.52 if z > 13 else 0.28)
	var top_lift := _smoothstep(17.0, 22.0, ly) * 0.22
	var low_shade := _smoothstep(12.0, 4.0, ly) * (0.38 if z < 18 else 0.20)
	var c := base.lerp(warm_hi, clampf(halo + top_lift * 0.55 + lock_ribbon * 0.14, 0.0, 0.68))
	if low_shade > 0.02:
		c = c.lerp(cool_sh, low_shade)
	return c


static func _fill_superellipsoid(
	cells: PackedInt32Array,
	colors: PackedColorArray,
	channels: PackedStringArray,
	active: PackedInt32Array,
	cx: float,
	cy: float,
	cz: float,
	rx: float,
	ry: float,
	rz: float,
	exp_val: float,
	base: Color,
	hi: Color,
	sh: Color,
	ch: String,
	flat_color: bool = false,
	max_y_clip: int = 999,
	keep_brow_clear: bool = false
) -> void:
	var x0 := maxi(0, int(floor(cx - rx - 0.5)))
	var x1 := mini(GRID_W - 1, int(ceil(cx + rx + 0.5)))
	var y0 := maxi(0, int(floor(cy - ry - 0.5)))
	var y1 := mini(mini(GRID_H - 1, max_y_clip), int(ceil(cy + ry + 0.5)))
	var z0 := maxi(0, int(floor(cz - rz - 0.5)))
	var z1 := mini(GRID_D - 1, int(ceil(cz + rz + 0.5)))
	var inv_rx := 1.0 / maxf(rx, 0.05)
	var inv_ry := 1.0 / maxf(ry, 0.05)
	var inv_rz := 1.0 / maxf(rz, 0.05)
	for y in range(y0, y1 + 1):
		var dy := absf((float(y) + 0.5 - cy) * inv_ry)
		if dy > 1.03:
			continue
		var dy_p := pow(dy, exp_val)
		for z in range(z0, z1 + 1):
			var dz := absf((float(z) + 0.5 - cz) * inv_rz)
			if dz > 1.03:
				continue
			var dz_p := pow(dz, exp_val)
			if dy_p + dz_p > 1.02:
				continue
			for x in range(x0, x1 + 1):
				if keep_brow_clear and z == Z_FACE and y <= Y_BASE + 13 and x >= 11 and x <= 22:
					continue
				var dx := absf((float(x) + 0.5 - cx) * inv_rx)
				if pow(dx, exp_val) + dy_p + dz_p <= 1.01:
					var col := base if flat_color else _hair_strand_shade(base, hi, sh, x, y, z)
					_vox_set(cells, colors, channels, active, x, y, z, col, ch)


static func _paint_hair_lock_spline(
	cells: PackedInt32Array,
	colors: PackedColorArray,
	channels: PackedStringArray,
	active: PackedInt32Array,
	points: Array,
	base: Color,
	hi: Color,
	sh: Color,
	ch: String = "hair_strand",
	exp_val: float = 2.25,
	flat_color: bool = false,
	max_y_clip: int = 999,
	keep_brow_clear: bool = false
) -> void:
	for s_idx in range(points.size() - 1):
		var a: Dictionary = points[s_idx]
		var b: Dictionary = points[s_idx + 1]
		var ax := float(a["x"])
		var ay := float(a["y"])
		var az := float(a["z"])
		var bx := float(b["x"])
		var by := float(b["y"])
		var bz := float(b["z"])
		var dist := Vector3(bx - ax, by - ay, bz - az).length()
		var steps := clampi(int(ceil(dist * 1.35)), 4, 12)
		var arx := float(a.get("rx", a.get("r", 1.2)))
		var ary := float(a.get("ry", a.get("r", 1.2)))
		var arz := float(a.get("rz", a.get("r", 1.2)))
		var brx := float(b.get("rx", b.get("r", 1.2)))
		var bry := float(b.get("ry", b.get("r", 1.2)))
		var brz := float(b.get("rz", b.get("r", 1.2)))
		for i in range(steps + 1):
			var t := float(i) / float(steps)
			_fill_superellipsoid(
				cells, colors, channels, active,
				lerpf(ax, bx, t), lerpf(ay, by, t), lerpf(az, bz, t),
				lerpf(arx, brx, t), lerpf(ary, bry, t), lerpf(arz, brz, t),
				exp_val, base, hi, sh, ch, flat_color, max_y_clip, keep_brow_clear
			)


static func _smooth_hair_nubs(cells: PackedInt32Array, channels: PackedStringArray, active: PackedInt32Array) -> void:
	var to_clear: PackedInt32Array = PackedInt32Array()
	var stride_z := GRID_W * GRID_H
	for i: int in active:
		var slot := cells[i]
		if slot == 0 or channels[slot - 1] != "hair_strand":
			continue
		var z := i / stride_z
		var rem := i % stride_z
		var y := rem / GRID_W
		var x := rem % GRID_W
		if x <= 0 or x >= GRID_W - 1 or y <= 0 or y >= GRID_H - 1 or z <= 0 or z >= GRID_D - 1:
			continue
		var nbrs := 0
		for offset: int in [1, -1, GRID_W, -GRID_W, stride_z, -stride_z]:
			var ns := cells[i + offset]
			if ns != 0 and channels[ns - 1] == "hair_strand":
				nbrs += 1
		if nbrs <= 1:
			to_clear.append(i)
	for ci: int in to_clear:
		cells[ci] = 0


static func _face_half_width(face_shape: String, ly: int) -> float:
	match face_shape:
		"angular_heroic":
			match ly:
				0: return 3.2
				1: return 4.7
				2: return 5.9
				3: return 6.7
				4: return 6.9
				5: return 7.15
				6: return 7.45
				7, 8, 9, 10: return 7.85
				11, 12, 13, 14: return 7.5
				15: return 7.15
				16: return 6.7
				17: return 6.0
				18: return 4.9
				_: return 3.4
		"soft_round":
			match ly:
				0: return 4.2
				1: return 5.6
				2: return 6.7
				3: return 7.5
				4: return 8.0
				5, 6, 7, 8, 9, 10, 11: return 8.3
				12, 13, 14: return 8.0
				15: return 7.5
				16: return 6.9
				17: return 6.1
				18: return 4.9
				_: return 3.4
		"noble_slender":
			match ly:
				0: return 2.1
				1: return 3.3
				2: return 4.4
				3: return 5.4
				4: return 6.1
				5: return 6.6
				6, 7, 8, 9, 10, 11, 12, 13: return 7.05
				14: return 6.95
				15: return 6.7
				16: return 6.3
				17: return 5.6
				18: return 4.55
				_: return 3.15
		"square_sturdy":
			match ly:
				0: return 5.5
				1: return 6.9
				2: return 7.55
				3: return 7.8
				4: return 7.95
				5, 6, 7, 8, 9, 10, 11, 12, 13, 14: return 8.05
				15: return 7.65
				16: return 7.15
				17: return 6.45
				18: return 5.3
				_: return 3.8
		"heart_delicate":
			match ly:
				0: return 1.65
				1: return 2.9
				2: return 4.1
				3: return 5.2
				4: return 6.1
				5: return 6.85
				6: return 7.4
				7, 8, 9, 10, 11, 12, 13: return 7.9
				14, 15: return 7.8
				16: return 7.25
				17: return 6.45
				18: return 5.25
				_: return 3.6
		"elven_tapered":
			match ly:
				0: return 1.6
				1: return 2.65
				2: return 3.75
				3: return 4.75
				4: return 5.55
				5: return 6.15
				6: return 6.6
				7, 8, 9, 10, 11: return 7.05
				12, 13, 14: return 6.95
				15: return 6.65
				16: return 6.2
				17: return 5.5
				18: return 4.5
				_: return 3.1
		"broad_jaw":
			match ly:
				0: return 6.0
				1: return 7.3
				2: return 7.9
				3: return 8.2
				4: return 8.3
				5, 6, 7, 8, 9, 10, 11, 12, 13: return 8.35
				14: return 8.1
				15: return 7.75
				16: return 7.2
				17: return 6.45
				18: return 5.35
				_: return 3.85
		_:
			# oval_balanced
			match ly:
				0: return 3.05
				1: return 4.35
				2: return 5.35
				3: return 6.15
				4: return 6.8
				5: return 7.2
				6, 7, 8, 9, 10, 11, 12, 13: return 7.5
				14: return 7.35
				15: return 7.1
				16: return 6.7
				17: return 6.0
				18: return 4.9
				_: return 3.4


static func _face_shape_params(face_shape: String) -> Dictionary:
	match face_shape:
		"angular_heroic":
			return {"jaw_exp": 3.3, "cheek_exp": 2.75, "chin_bias": 0.45, "brow_bias": 0.55}
		"soft_round":
			return {"jaw_exp": 2.1, "cheek_exp": 2.25, "chin_bias": -0.30, "brow_bias": -0.30}
		"noble_slender":
			return {"jaw_exp": 2.45, "cheek_exp": 2.6, "chin_bias": 0.25, "brow_bias": 0.15}
		"square_sturdy":
			return {"jaw_exp": 4.4, "cheek_exp": 3.3, "chin_bias": 0.50, "brow_bias": 0.65}
		"heart_delicate":
			return {"jaw_exp": 2.2, "cheek_exp": 2.5, "chin_bias": 0.20, "brow_bias": -0.20}
		"elven_tapered":
			return {"jaw_exp": 2.4, "cheek_exp": 2.6, "chin_bias": 0.25, "brow_bias": 0.0}
		"broad_jaw":
			return {"jaw_exp": 4.5, "cheek_exp": 3.4, "chin_bias": 0.55, "brow_bias": 0.70}
		_:
			return {"jaw_exp": 2.5, "cheek_exp": 2.6, "chin_bias": 0.0, "brow_bias": 0.15}


static func _build_v7_option3_face_meshes(spec: Dictionary) -> Dictionary:
	var cells := PackedInt32Array()
	cells.resize(GRID_W * GRID_H * GRID_D)
	var colors := PackedColorArray()
	var channels := PackedStringArray()
	var active := PackedInt32Array()

	var skin := Color.from_string(str(spec["skin_hex"]), Color("#dfb18b"))
	var hair_base := Color.from_string(str(spec["hair_hex"]), Color("#663c26"))
	var facial := _derive_harmonized_facial_colors(skin, hair_base)
	var skin_hi: Color = facial["skin_hi"]
	var skin_sh: Color = facial["skin_shade"]
	var skin_deep: Color = facial["skin_deep"]
	var sub_chin_ao: Color = facial["sub_chin_ao"]
	var neck_clavicle: Color = facial["neck_clavicle"]
	var brow_main: Color = facial["brow_main"]
	var brow_soft: Color = facial["brow_soft"]
	var lash_col: Color = facial["lash_col"]
	var lid_crease: Color = facial["lid_crease"]

	var iris_col := Color.from_string(str(spec["iris_hex"]), Color("#3882c6"))
	var iris_deep := Color.from_string(str(spec["iris_deep_hex"]), iris_col.darkened(0.35))
	var iris_bright := Color.from_string(str(spec["iris_bright_hex"]), iris_col.lightened(0.32))
	var lip_raw := Color.from_string(str(spec["lip_hex"]), Color("#c9886a"))
	var lip_natural := lip_raw.lerp(skin, 0.22)
	var lip_soft := lip_natural.lerp(skin, 0.44)
	var lip_line := _shade_color(lip_natural, 0.78).lerp(skin_sh, 0.22)
	var lip_hi := lip_natural.lerp(Color("#f7dcd4"), 0.24)

	var face_shape := str(spec["face_shape"])
	var brow_id := str(spec["eyebrow"])
	var eye_id := str(spec["eye_shape"])
	var nose_id := str(spec["nose"])
	var mouth_id := str(spec["mouth"])
	var blink_stage := int(spec["blink_stage"])
	var blink_p := float(blink_stage) / 3.0
	var expr := FacialChannelsScript.sample_option3_expression(str(spec["expression"]), 0.0, blink_p)
	var expr_name := str(expr["expression"])
	var blink_mode := str(expr.get("blink_mode", "open"))

	# 1. Option-B Sculpted Cranium & 90-Degree Profile (34x38x34 canvas, smooth non-speckly skin shading)
	var fp := _face_shape_params(face_shape)
	var jaw_exp := float(fp["jaw_exp"])
	var cheek_exp := float(fp["cheek_exp"])
	var chin_bias := float(fp["chin_bias"])
	var brow_bias := float(fp["brow_bias"])

	for ly in range(0, 20):
		var y := Y_BASE + ly
		var hw := _face_half_width(face_shape, ly)
		if ly == 0:
			hw *= 0.95
		elif ly >= 8 and ly <= 10:
			hw += 0.15

		# Curved occiput & tapered nape tuck
		var zb := float(Z_BACK)
		match ly:
			0: zb = float(Z_BACK) + 6.6
			1: zb = float(Z_BACK) + 5.2
			2: zb = float(Z_BACK) + 4.0
			3: zb = float(Z_BACK) + 3.1
			4: zb = float(Z_BACK) + 2.4
			5: zb = float(Z_BACK) + 1.7
			6: zb = float(Z_BACK) + 1.1
			7: zb = float(Z_BACK) + 0.5
			8, 9, 14: zb = float(Z_BACK)
			10, 11, 12, 13: zb = float(Z_BACK) - 0.5
			15: zb = float(Z_BACK) + 0.3
			16: zb = float(Z_BACK) + 0.9
			17: zb = float(Z_BACK) + 1.8
			18: zb = float(Z_BACK) + 3.0
			_: zb = float(Z_BACK) + 4.8

		# Option-B stereoscopic 90-degree front profile (chin step, lip plane, brow ridge, forehead slope)
		var zf := float(Z_FACE)
		if ly == 0:
			zf = float(Z_FACE) - 1.15 + chin_bias * 0.5
		elif ly == 1:
			zf = float(Z_FACE) + 0.05 + chin_bias * 0.5
		elif ly == 2:
			zf = float(Z_FACE) - 0.65
		elif ly == 3 or ly == 4:
			zf = float(Z_FACE) + 0.12
		elif ly >= 5 and ly <= 10:
			zf = float(Z_FACE)
		elif ly >= 11 and ly <= 13:
			zf = float(Z_FACE) + (0.45 if brow_bias > 0.25 else 0.15)
		elif ly == 14:
			zf = float(Z_FACE) - 0.15
		elif ly == 15:
			zf = float(Z_FACE) - 0.5
		elif ly == 16:
			zf = float(Z_FACE) - 1.0
		elif ly == 17:
			zf = float(Z_FACE) - 1.8
		elif ly == 18:
			zf = float(Z_FACE) - 3.0
		else:
			zf = float(Z_FACE) - 4.8

		var exp_x := jaw_exp if ly <= 5 else cheek_exp
		var exp_z := 2.65
		var iz0 := int(floor(zb))
		var iz1 := int(ceil(zf))
		var zc := (zb + zf) * 0.5
		var hz := (zf - zb) * 0.5 + 0.55

		for z in range(iz0, iz1 + 1):
			var z_norm := absf((float(z) + 0.5 - zc) / hz)
			if z_norm > 1.05:
				continue
			var z_pow := pow(z_norm, exp_z)
			for x in range(6, 28):
				var ax := absf((float(x) + 0.5) - CX)
				var x_norm := ax / (hw + 0.22)
				if pow(x_norm, exp_x) + z_pow <= 1.02:
					var col := skin
					if ly == 0:
						var is_front_rim := z >= Z_FACE - 2 and ax <= hw - 1.2
						col = skin.lerp(sub_chin_ao, 0.30 if is_front_rim else 0.66)
					elif ly == 1:
						if z >= Z_FACE - 1 and ax <= 2.4:
							col = skin.lerp(skin_hi, 0.10)
						else:
							var jaw_roll := _smoothstep(hw - 2.4, hw + 0.1, ax) * 0.28 + _smoothstep(float(Z_FACE - 1), float(Z_FACE - 4), float(z)) * 0.14
							if jaw_roll > 0.02:
								col = skin.lerp(sub_chin_ao, minf(0.42, jaw_roll))
					elif ly >= 4 and ly <= 6 and ax >= hw - 1.6 and z >= Z_FACE - 4:
						col = col.lerp(skin_sh, 0.14)
					elif ly >= 8 and ly <= 9 and ax >= 4.2 and ax <= 6.0 and z >= Z_FACE - 1:
						col = col.lerp(skin_hi, 0.12)
					elif ly == 2 and ax <= 2.0 and z >= Z_FACE - 1:
						col = col.lerp(skin_deep, 0.22)
					elif ly >= 15 and z >= Z_FACE - 2:
						col = col.lerp(skin_hi, 0.10)
					_vox_set(cells, colors, channels, active, x, y, z, col, "skin_living")

	# Seal orbital side-walls & clean front facial plane so eyeballs NEVER peek out 90-degree temples
	for ly in range(5, 14):
		var y := Y_BASE + ly
		var w_half := mini(6, int(floor(_face_half_width(face_shape, ly) - 0.5)))
		for x in range(int(round(CX)) - w_half, int(round(CX)) + w_half):
			if _vox_get(cells, x, y, Z_FACE - 1) == 0:
				_vox_set(cells, colors, channels, active, x, y, Z_FACE - 1, skin, "skin_living")
			if _vox_get(cells, x, y, Z_FACE - 2) == 0:
				_vox_set(cells, colors, channels, active, x, y, Z_FACE - 2, skin, "skin_living")
			if absf((float(x) + 0.5) - CX) <= 5.5 and _vox_get(cells, x, y, Z_FACE) == 0:
				_vox_set(cells, colors, channels, active, x, y, Z_FACE, skin, "skin_living")
	for ly in range(7, 13):
		var y := Y_BASE + ly
		for tx: int in [10, 23]:
			for tz: int in [Z_FACE - 2, Z_FACE - 1]:
				if _vox_get(cells, tx, y, tz) == 0:
					_vox_set(cells, colors, channels, active, tx, y, tz, skin_sh, "skin_living")

	# Seamless neck stub with anatomical warm sub-chin AO gradient tapering smoothly toward clavicle
	for ny in range(Y_BASE - 3, Y_BASE):
		for nz in range(Z_BACK + 4, Z_BACK + 10):
			for nx in range(14, 20):
				var nax := absf((float(nx) + 0.5) - CX)
				if nax + absf(float(nz) - float(Z_BACK + 6.5)) <= 4.2:
					var is_front_n := nz >= Z_BACK + 7
					var is_side_n := nax >= 2.2
					var ncol := skin
					if ny == Y_BASE - 1:
						ncol = skin.lerp(sub_chin_ao, 0.96 if (is_front_n and nax <= 1.8) else 0.84)
					elif ny == Y_BASE - 2:
						ncol = skin.lerp(sub_chin_ao, 0.48 if (is_front_n and nax <= 1.6) else (0.36 if is_side_n else 0.24))
					else:
						if is_front_n and nax <= 1.0:
							ncol = skin.lerp(neck_clavicle, 0.56)
						elif is_side_n:
							ncol = skin.lerp(neck_clavicle, 0.44)
					_vox_set(cells, colors, channels, active, nx, ny, nz, ncol, "skin_living")

	# Sculpted Ears (tucked human ears OR long graceful elven ears)
	var ear_anchor_x := int(round(_face_half_width(face_shape, 9)))
	var ear_z := Z_BACK + 6
	var is_elven := bool(spec["pointed_ears"]) or face_shape == "elven_tapered"
	for ear_side: Array in [[int(round(CX)) - ear_anchor_x - 1, -1], [int(round(CX)) + ear_anchor_x, 1]]:
		var ex: int = ear_side[0]
		var sgn: int = ear_side[1]
		_fill_box(cells, colors, channels, active, ex, Y_BASE + 7, ear_z, ex, Y_BASE + 10, ear_z + 2, skin, "skin_living")
		_vox_set(cells, colors, channels, active, ex, Y_BASE + 8, ear_z + 1, skin_sh, "skin_living")
		_vox_set(cells, colors, channels, active, ex, Y_BASE + 9, ear_z + 1, skin_sh, "skin_living")
		_vox_clear(cells, ex, Y_BASE + 7, ear_z)
		if is_elven:
			_fill_box(cells, colors, channels, active, ex + sgn, Y_BASE + 8, ear_z - 1, ex + sgn, Y_BASE + 11, ear_z + 1, skin, "skin_living")
			_fill_box(cells, colors, channels, active, ex + sgn * 2, Y_BASE + 9, ear_z - 2, ex + sgn * 2, Y_BASE + 12, ear_z, skin, "skin_living")
			_fill_box(cells, colors, channels, active, ex + sgn * 3, Y_BASE + 11, ear_z - 3, ex + sgn * 3, Y_BASE + 12, ear_z - 1, skin_hi, "skin_living")
			_vox_set(cells, colors, channels, active, ex + sgn * 4, Y_BASE + 12, ear_z - 3, skin_hi, "skin_living")

	# Soft blended cheek blush driven by live expression
	var blush_amt := float(expr["cheek_blush"])
	if blush_amt > 0.08:
		var cheek_c := skin.lerp(Color("#e88680"), clampf(blush_amt * 0.65, 0.0, 0.40))
		_fill_box(cells, colors, channels, active, 11, Y_BASE + 6, Z_FACE, 12, Y_BASE + 6, Z_FACE, cheek_c, "skin_living")
		_fill_box(cells, colors, channels, active, 21, Y_BASE + 6, Z_FACE, 22, Y_BASE + 6, Z_FACE, cheek_c, "skin_living")
		if blush_amt >= 0.30:
			var soft_blush := skin.lerp(cheek_c, 0.60)
			_fill_box(cells, colors, channels, active, 11, Y_BASE + 5, Z_FACE, 12, Y_BASE + 5, Z_FACE, soft_blush, "skin_living")
			_fill_box(cells, colors, channels, active, 21, Y_BASE + 5, Z_FACE, 22, Y_BASE + 5, Z_FACE, soft_blush, "skin_living")

	# 2. All 16 Orthogonal Eye Styles (100% decoupled from 16 iris colors, recessed z = Z_FACE - 1, same-side upper-left glint!)
	var eye_w := 4
	var eye_h := 2
	var eye_y := Y_BASE + 8
	var eye_lx0 := 11
	var eye_rx0 := 19
	match eye_id:
		"pixel_dot_2x2":
			eye_w = 2; eye_h = 2; eye_y = Y_BASE + 8; eye_lx0 = 12; eye_rx0 = 20
		"pixel_tall_1x2":
			eye_w = 1; eye_h = 2; eye_y = Y_BASE + 8; eye_lx0 = 13; eye_rx0 = 20
		"pixel_narrow_3x1":
			eye_w = 3; eye_h = 1; eye_y = Y_BASE + 8; eye_lx0 = 12; eye_rx0 = 19
		"pixel_soft_3x2", "pixel_cheer_arc":
			eye_w = 3; eye_h = 2; eye_y = Y_BASE + 8; eye_lx0 = 12; eye_rx0 = 19
		"narrow_blade_4x1":
			eye_w = 4; eye_h = 1; eye_y = Y_BASE + 8; eye_lx0 = 11; eye_rx0 = 19
		"rpg_luminous_4x3", "round_bright_4x3", "vertical_slit_4x3", "arcane_glow_4x3":
			eye_w = 4; eye_h = 3; eye_y = Y_BASE + 7; eye_lx0 = 11; eye_rx0 = 19
		_:
			# Option-B Balanced Default & 4x2 family (standard_almond_4x2, noble_refined_4x2, warm_gentle_4x2, fox_slanted_4x2, stoic_heavy_4x2, weary_calm_4x2)
			eye_w = 4; eye_h = 2; eye_y = Y_BASE + 8; eye_lx0 = 11; eye_rx0 = 19

	var shutter := int(expr["shutter_rows"])
	var lower_lid_shutter := int(expr.get("lower_lid_shutter", 0))
	var lower_lift := int(expr["lower_lid_lift"])
	var catchlight_occluded := bool(expr["catchlight_occluded"])
	var sclera_col := Color("#f3efe9").lerp(Color("#f0e9df"), 0.35)
	if eye_id == "arcane_glow_4x3":
		sclera_col = iris_bright.lerp(Color.WHITE, 0.58)
	elif eye_id == "vertical_slit_4x3":
		sclera_col = Color("#f6ecd0")
	var sclera_top := sclera_col.lerp(Color("#c8d0dc"), 0.28)
	var glint_col := Color.WHITE
	var pupil_core := _shade_color(iris_deep, 0.65 if expr_name in ["surprised", "fear"] else 0.72)
	var ez := Z_FACE - 1
	var gaze_shift := int(round(float(expr["gaze_x"]) * 1.0))

	for side_i in range(2):
		var is_left := side_i == 0
		var ex0: int = eye_lx0 if is_left else eye_rx0
		var x_end := ex0 + eye_w - 1
		var y_top := eye_y + eye_h - 1

		# Opaque orbital socket backing
		_fill_box(cells, colors, channels, active, ex0, eye_y, Z_FACE - 2, x_end, y_top, Z_FACE - 2, Color("#261d1b"), "skin_living")

		# Peaceful closed expression (Option-A dreamy curved downward lash crescent u u)
		if blink_mode == "closed_expression":
			_fill_box(cells, colors, channels, active, ex0, eye_y, Z_FACE, x_end, y_top, Z_FACE, skin, "eyelid_skin")
			if eye_h >= 2:
				_fill_box(cells, colors, channels, active, ex0, eye_y + 1, Z_FACE, x_end, eye_y + 1, Z_FACE, skin.lerp(skin_sh, 0.32), "eyelid_skin")
			if eye_w >= 4:
				_vox_set(cells, colors, channels, active, ex0 + 0, eye_y + mini(1, eye_h - 1), Z_FACE, lash_col.lerp(skin, 0.38), "eyelid_skin")
				_vox_set(cells, colors, channels, active, ex0 + 1, eye_y, Z_FACE, lash_col, "eyelid_skin")
				_vox_set(cells, colors, channels, active, ex0 + 2, eye_y, Z_FACE, lash_col, "eyelid_skin")
				_vox_set(cells, colors, channels, active, ex0 + 3, eye_y + mini(1, eye_h - 1), Z_FACE, lash_col.lerp(skin, 0.38), "eyelid_skin")
			elif eye_w == 3:
				_vox_set(cells, colors, channels, active, ex0 + 0, eye_y + mini(1, eye_h - 1), Z_FACE, lash_col.lerp(skin, 0.38), "eyelid_skin")
				_vox_set(cells, colors, channels, active, ex0 + 1, eye_y, Z_FACE, lash_col, "eyelid_skin")
				_vox_set(cells, colors, channels, active, ex0 + 2, eye_y + mini(1, eye_h - 1), Z_FACE, lash_col.lerp(skin, 0.38), "eyelid_skin")
			else:
				for i in range(eye_w):
					_vox_set(cells, colors, channels, active, ex0 + i, eye_y, Z_FACE, lash_col.lerp(skin, 0.25), "eyelid_skin")
			continue

		# Joyful laughing crescent eyes ^ ^ (Option-A high contrast, zero stray bar!)
		if expr_name == "laugh" and blink_mode != "creature_shutter":
			_fill_box(cells, colors, channels, active, ex0, eye_y, Z_FACE, x_end, y_top, Z_FACE, skin, "eyelid_skin")
			_fill_box(cells, colors, channels, active, ex0, y_top + 1, Z_FACE, x_end, y_top + 1, Z_FACE, skin, "skin_living")
			var peak_y := eye_y + mini(1, eye_h - 1) if eye_h == 2 else (eye_y + 2 if eye_h >= 3 else eye_y)
			var corner_y := maxi(eye_y, peak_y - 1)
			if eye_w >= 4:
				_vox_set(cells, colors, channels, active, ex0 + 0, corner_y, Z_FACE, lash_col.lerp(skin, 0.24), "eyelid_skin")
				_vox_set(cells, colors, channels, active, ex0 + 1, peak_y, Z_FACE, lash_col, "eyelid_skin")
				_vox_set(cells, colors, channels, active, ex0 + 2, peak_y, Z_FACE, lash_col, "eyelid_skin")
				_vox_set(cells, colors, channels, active, ex0 + 3, corner_y, Z_FACE, lash_col.lerp(skin, 0.24), "eyelid_skin")
			elif eye_w == 3:
				_vox_set(cells, colors, channels, active, ex0 + 0, corner_y, Z_FACE, lash_col.lerp(skin, 0.24), "eyelid_skin")
				_vox_set(cells, colors, channels, active, ex0 + 1, peak_y, Z_FACE, lash_col, "eyelid_skin")
				_vox_set(cells, colors, channels, active, ex0 + 2, corner_y, Z_FACE, lash_col.lerp(skin, 0.24), "eyelid_skin")
			else:
				for i in range(eye_w):
					_vox_set(cells, colors, channels, active, ex0 + i, peak_y, Z_FACE, lash_col, "eyelid_skin")
			continue

		# Carve 1-voxel recessed orbital socket on Z_FACE
		_clear_box(cells, ex0, eye_y, Z_FACE, x_end, y_top, Z_FACE)

		# Upper lid fold on Z_FACE above socket (harmonized to hair/skin, never pitch black slab)
		var lid_y := y_top + 1
		if blink_mode == "creature_shutter" and shutter > 0:
			_fill_box(cells, colors, channels, active, ex0, lid_y, Z_FACE, x_end, lid_y, Z_FACE, skin, "skin_living")
		elif eye_id in ["pixel_dot_2x2", "pixel_tall_1x2", "pixel_narrow_3x1", "pixel_soft_3x2", "pixel_cheer_arc"]:
			_fill_box(cells, colors, channels, active, ex0, lid_y, Z_FACE, x_end, lid_y, Z_FACE, skin.lerp(skin_sh, 0.28), "eyelid_skin")
		elif eye_id in ["rpg_luminous_4x3", "round_bright_4x3", "vertical_slit_4x3", "arcane_glow_4x3"]:
			for i in range(eye_w):
				var is_inner := (i == eye_w - 1) if is_left else (i == 0)
				_vox_set(cells, colors, channels, active, ex0 + i, lid_y, Z_FACE, lash_col.lerp(skin, 0.36 if is_inner else 0.14), "eyelid_skin")
		else:
			# Option-B anatomical upper lid rim
			for i in range(eye_w):
				var is_mid := (i == 1 or i == 2)
				var lid_c := lash_col.lerp(skin, 0.38) if is_mid else skin.lerp(lid_crease, 0.48)
				_vox_set(cells, colors, channels, active, ex0 + i, lid_y, Z_FACE, lid_c, "eyelid_skin")

		# Style-specific outer/inner eye contour accents
		var outer_x := ex0 if is_left else x_end
		var wing_x := (ex0 - 1) if is_left else (x_end + 1)
		if eye_id == "fox_slanted_4x2":
			if _vox_get(cells, wing_x, lid_y, Z_FACE) != 0:
				_vox_set(cells, colors, channels, active, wing_x, lid_y, Z_FACE, lash_col.lerp(skin, 0.35), "eyelid_skin")
			_vox_set(cells, colors, channels, active, outer_x, lid_y, Z_FACE, lash_col.lerp(skin, 0.12), "eyelid_skin")
		elif eye_id == "noble_refined_4x2":
			if _vox_get(cells, wing_x, lid_y, Z_FACE) != 0:
				_vox_set(cells, colors, channels, active, wing_x, lid_y, Z_FACE, skin.lerp(lid_crease, 0.52), "eyelid_skin")
		elif eye_id == "weary_calm_4x2":
			_vox_set(cells, colors, channels, active, outer_x, y_top, Z_FACE, skin.lerp(lid_crease, 0.55), "eyelid_skin")
		elif eye_id == "stoic_heavy_4x2":
			_fill_box(cells, colors, channels, active, ex0, lid_y, Z_FACE, x_end, lid_y, Z_FACE, lash_col.lerp(skin, 0.25), "eyelid_skin")
			_vox_set(cells, colors, channels, active, outer_x, y_top, Z_FACE, skin.lerp(skin_sh, 0.45), "eyelid_skin")

		# Recessed Eyeball Painting on ez = Z_FACE - 1 (all 16 orthogonal styles tinted by iris_col!)
		_fill_box(cells, colors, channels, active, ex0, eye_y, ez, x_end, y_top, ez, sclera_col, "eye_cornea")
		if eye_id == "pixel_dot_2x2":
			_vox_set(cells, colors, channels, active, ex0 + 0, eye_y + 0, ez, iris_bright, "eye_cornea")
			_vox_set(cells, colors, channels, active, ex0 + 1, eye_y + 0, ez, iris_col, "eye_cornea")
			_vox_set(cells, colors, channels, active, ex0 + 0, eye_y + 1, ez, iris_col if catchlight_occluded else glint_col, "eye_cornea")
			_vox_set(cells, colors, channels, active, ex0 + 1, eye_y + 1, ez, pupil_core, "eye_cornea")
		elif eye_id == "pixel_tall_1x2":
			_vox_set(cells, colors, channels, active, ex0, eye_y + 0, ez, iris_col, "eye_cornea")
			_vox_set(cells, colors, channels, active, ex0, eye_y + 1, ez, pupil_core if catchlight_occluded else iris_bright.lerp(glint_col, 0.65), "eye_cornea")
		elif eye_id == "pixel_narrow_3x1":
			var mid_x := ex0 + 1
			_vox_set(cells, colors, channels, active, mid_x, eye_y, ez, pupil_core, "eye_cornea")
			_vox_set(cells, colors, channels, active, ex0 + (0 if is_left else 2), eye_y, ez, iris_bright if not catchlight_occluded else iris_col, "eye_cornea")
		elif eye_id == "pixel_soft_3x2":
			var ix0 := ex0 + (1 if is_left else 0)
			_vox_set(cells, colors, channels, active, ix0, eye_y + 0, ez, iris_bright, "eye_cornea")
			_vox_set(cells, colors, channels, active, ix0 + 1, eye_y + 0, ez, iris_col, "eye_cornea")
			_vox_set(cells, colors, channels, active, ix0, eye_y + 1, ez, iris_col if catchlight_occluded else glint_col, "eye_cornea")
			_vox_set(cells, colors, channels, active, ix0 + 1, eye_y + 1, ez, pupil_core, "eye_cornea")
		elif eye_id == "pixel_cheer_arc":
			_vox_set(cells, colors, channels, active, ex0 + 0, eye_y + 0, ez, iris_bright, "eye_cornea")
			_vox_set(cells, colors, channels, active, ex0 + 1, eye_y + 1, ez, pupil_core, "eye_cornea")
			_vox_set(cells, colors, channels, active, ex0 + 2, eye_y + 0, ez, iris_col, "eye_cornea")
			if not catchlight_occluded:
				_vox_set(cells, colors, channels, active, ex0 + 0, eye_y + 1, ez, glint_col, "eye_cornea")
		elif eye_id == "narrow_blade_4x1":
			var ix_l := clampi(1 + gaze_shift, 0, 2)
			_vox_set(cells, colors, channels, active, ex0 + ix_l, eye_y, ez, iris_bright if catchlight_occluded else glint_col.lerp(iris_bright, 0.35), "eye_cornea")
			_vox_set(cells, colors, channels, active, ex0 + ix_l + 1, eye_y, ez, pupil_core, "eye_cornea")
		elif eye_h == 3:
			# 4x3 RPG & Exotic family (rpg_luminous_4x3, round_bright_4x3, vertical_slit_4x3, arcane_glow_4x3)
			var ix_l := clampi(1 + gaze_shift, 0, 2)
			var ix_r := ix_l + 1
			var lower_glow := iris_bright.lerp(Color.WHITE, 0.30 if eye_id == "arcane_glow_4x3" else 0.22)
			for i in range(eye_w):
				if i != ix_l and i != ix_r:
					_vox_set(cells, colors, channels, active, ex0 + i, eye_y + 2, ez, sclera_top, "eye_cornea")
			_vox_set(cells, colors, channels, active, ex0 + ix_l, eye_y + 0, ez, lower_glow, "eye_cornea")
			_vox_set(cells, colors, channels, active, ex0 + ix_r, eye_y + 0, ez, iris_bright, "eye_cornea")
			_vox_set(cells, colors, channels, active, ex0 + ix_l, eye_y + 1, ez, iris_col, "eye_cornea")
			_vox_set(cells, colors, channels, active, ex0 + ix_r, eye_y + 1, ez, pupil_core, "eye_cornea")
			_vox_set(cells, colors, channels, active, ex0 + ix_l, eye_y + 2, ez, iris_col if catchlight_occluded else glint_col, "eye_cornea")
			_vox_set(cells, colors, channels, active, ex0 + ix_r, eye_y + 2, ez, pupil_core, "eye_cornea")
			if eye_id == "vertical_slit_4x3":
				_vox_set(cells, colors, channels, active, ex0 + ix_r, eye_y + 0, ez, pupil_core, "eye_cornea")
				_vox_set(cells, colors, channels, active, ex0 + ix_r, eye_y + 1, ez, pupil_core, "eye_cornea")
				_vox_set(cells, colors, channels, active, ex0 + ix_r, eye_y + 2, ez, pupil_core, "eye_cornea")
			elif eye_id == "round_bright_4x3":
				_vox_set(cells, colors, channels, active, ex0 + ix_l, eye_y + 1, ez, iris_bright, "eye_cornea")
			elif eye_id == "arcane_glow_4x3":
				_vox_set(cells, colors, channels, active, ex0 + ix_r, eye_y + 1, ez, iris_bright.lerp(Color.WHITE, 0.45), "eye_cornea")
		else:
			# 4x2 Option-B Balanced Default & Narrow/Sharp family
			var ix_l := clampi(1 + gaze_shift, 0, 2)
			var ix_r := ix_l + 1
			for i in range(eye_w):
				if i != ix_l and i != ix_r:
					_vox_set(cells, colors, channels, active, ex0 + i, eye_y + 1, ez, sclera_top, "eye_cornea")
			var bot_l := iris_bright.lerp(Color.WHITE, 0.18) if eye_id == "warm_gentle_4x2" else iris_bright
			_vox_set(cells, colors, channels, active, ex0 + ix_l, eye_y + 0, ez, bot_l, "eye_cornea")
			_vox_set(cells, colors, channels, active, ex0 + ix_r, eye_y + 0, ez, iris_col, "eye_cornea")
			_vox_set(cells, colors, channels, active, ex0 + ix_l, eye_y + 1, ez, iris_col if catchlight_occluded else glint_col, "eye_cornea")
			_vox_set(cells, colors, channels, active, ex0 + ix_r, eye_y + 1, ez, pupil_core, "eye_cornea")

		# Subtle expression lid sculpting (angry slant, sad droop, smirk squint)
		if blink_mode == "open":
			if expr_name == "angry" and eye_h >= 2:
				var inner_x := x_end if is_left else ex0
				_vox_set(cells, colors, channels, active, inner_x, y_top, Z_FACE, skin, "eyelid_skin")
			elif expr_name == "sad" and eye_h >= 2:
				_vox_set(cells, colors, channels, active, outer_x, y_top, Z_FACE, skin.lerp(lid_crease, 0.35), "eyelid_skin")
			elif expr_name == "smirk" and is_left and eye_h >= 2:
				_fill_box(cells, colors, channels, active, ex0, y_top, Z_FACE, x_end, y_top, Z_FACE, skin.lerp(lid_crease, 0.25), "eyelid_skin")

		# MANDATORY CREATURE-STYLE SKIN-TONED EYELID SHUTTER (ZERO dark horizontal bar!)
		if blink_mode == "creature_shutter" or (blink_mode == "open" and shutter > 0):
			var upper_rows := mini(shutter, eye_h)
			for row in range(upper_rows):
				var sy := y_top - row
				var is_seam := (row == upper_rows - 1)
				var lid_col := lid_crease if is_seam else skin
				for ex in range(ex0, x_end + 1):
					_vox_set(cells, colors, channels, active, ex, sy, Z_FACE, lid_col, "eyelid_skin")
			if lower_lid_shutter >= 1 and eye_h >= 2:
				for ex in range(ex0, x_end + 1):
					_vox_set(cells, colors, channels, active, ex, eye_y, Z_FACE, skin.lerp(skin_hi, 0.16), "eyelid_skin")
		elif lower_lift > 0 and shutter == 0:
			var under_y := eye_y - 1
			if under_y >= Y_BASE + 5:
				_fill_box(cells, colors, channels, active, ex0 + mini(1, eye_w - 1), under_y, Z_FACE, maxi(ex0, x_end - 1), under_y, Z_FACE, skin.lerp(Color("#eba196"), 0.18), "skin_living")

	# 3. Hair-Luminance Harmonized Eyebrows (12 presets + clean continuous smirk cocked brow!)
	var brow_base_y := Y_BASE + 12
	for side_i in range(2):
		var is_left := side_i == 0
		var bx0 := 11 if is_left else 19
		var span := 4
		if brow_id == "pixel_dash":
			bx0 = 12 if is_left else 20
			span = 2
		elif brow_id == "short_compact":
			bx0 = 12 if is_left else 19
			span = 3
		elif brow_id == "feathered_curve":
			bx0 = 10 if is_left else 19
			span = 5

		var dy_expr: int = int(expr["brow_offset_l"]) if is_left else int(expr["brow_offset_r"])
		var base_y := brow_base_y + dy_expr
		if brow_id == "stern_low":
			base_y -= 1
		elif brow_id == "high_gentle":
			base_y += 1

		for i in range(span):
			var bx := bx0 + i
			var u_inner := float(i) / float(maxi(span - 1, 1)) if is_left else 1.0 - float(i) / float(maxi(span - 1, 1))
			var is_outer := u_inner < 0.15
			var is_inner := u_inner > 0.85

			# Split scar notch on left brow (clean 1-voxel diagonal break)
			if brow_id == "split_scar" and is_left and i == 1:
				continue

			var dy := 0
			match brow_id:
				"thin_arch":
					if is_outer and span >= 4:
						dy = -1
				"sword_angled":
					if is_inner:
						dy = -1
				"stern_low":
					if is_inner:
						dy = -1
				"feathered_curve":
					if is_outer:
						dy = -1
					elif i == 2:
						dy = 1
				"expressive_curved":
					if not is_outer and not is_inner:
						dy = 1

			# Expression overrides (smooth continuous shapes, ZERO choppy smirk staircase!)
			if expr_name == "angry":
				dy = -1 if is_inner else (1 if is_outer else 0)
			elif expr_name == "determined":
				dy = -1 if is_inner else 0
			elif expr_name == "sad" or expr_name == "fear":
				dy = 1 if is_inner else (-1 if is_outer else 0)
			elif expr_name == "surprised":
				dy = -1 if (span >= 4 and is_outer) else 0
			elif expr_name == "smirk":
				# Smooth continuous asymmetric cocked right brow (no jagged step!)
				if is_left:
					dy = 0
				else:
					dy = 0 if not is_outer else -1

			var by := clampi(base_y + dy, Y_BASE + 11, Y_BASE + 14)
			var bcol := brow_soft if is_outer else brow_main
			if brow_id == "faint_minimal":
				bcol = brow_soft.lerp(skin, 0.45)
			_vox_set(cells, colors, channels, active, bx, by, Z_FACE, bcol, "hair_strand")
			if is_outer and dy < 0 and by + 1 <= Y_BASE + 14:
				_vox_set(cells, colors, channels, active, bx, by + 1, Z_FACE, brow_soft.lerp(skin, 0.55), "skin_living")
			if brow_id == "thick_bushy" and not is_outer and by + 1 <= Y_BASE + 15:
				_vox_set(cells, colors, channels, active, bx, by + 1, Z_FACE, brow_main.lerp(skin, 0.25), "hair_strand")

	# 4. Option-B 90-Degree Stereoscopic Noses (10 presets including minimal pixel options!)
	var tip_hi := skin.lerp(skin_hi, 0.50)
	var under_shade := skin.lerp(skin_sh, 0.58)
	var alar_shade := skin.lerp(skin_sh, 0.34)
	match nose_id:
		"pixel_none_minimal":
			_fill_box(cells, colors, channels, active, 16, Y_BASE + 6, Z_FACE, 17, Y_BASE + 6, Z_FACE, skin.lerp(skin_hi, 0.22), "skin_living")
		"pixel_dot":
			_fill_box(cells, colors, channels, active, 16, Y_BASE + 6, Z_FACE + 1, 17, Y_BASE + 6, Z_FACE + 1, tip_hi, "skin_living")
			_fill_box(cells, colors, channels, active, 16, Y_BASE + 5, Z_FACE, 17, Y_BASE + 5, Z_FACE, under_shade, "skin_living")
		"button_upturned":
			_fill_box(cells, colors, channels, active, 16, Y_BASE + 6, Z_FACE + 1, 17, Y_BASE + 8, Z_FACE + 1, skin, "skin_living")
			_fill_box(cells, colors, channels, active, 16, Y_BASE + 6, Z_FACE + 2, 17, Y_BASE + 6, Z_FACE + 2, tip_hi, "skin_living")
			_vox_set(cells, colors, channels, active, 15, Y_BASE + 6, Z_FACE, alar_shade, "skin_living")
			_vox_set(cells, colors, channels, active, 18, Y_BASE + 6, Z_FACE, alar_shade, "skin_living")
			_fill_box(cells, colors, channels, active, 16, Y_BASE + 5, Z_FACE, 17, Y_BASE + 5, Z_FACE, under_shade, "skin_living")
		"aquiline_ridged":
			_fill_box(cells, colors, channels, active, 16, Y_BASE + 6, Z_FACE + 1, 17, Y_BASE + 10, Z_FACE + 1, skin, "skin_living")
			_fill_box(cells, colors, channels, active, 16, Y_BASE + 7, Z_FACE + 2, 17, Y_BASE + 9, Z_FACE + 2, tip_hi, "skin_living")
			_vox_set(cells, colors, channels, active, 15, Y_BASE + 6, Z_FACE, alar_shade, "skin_living")
			_vox_set(cells, colors, channels, active, 18, Y_BASE + 6, Z_FACE, alar_shade, "skin_living")
			_fill_box(cells, colors, channels, active, 16, Y_BASE + 5, Z_FACE + 1, 17, Y_BASE + 5, Z_FACE + 1, under_shade, "skin_living")
		"broad_sturdy":
			_fill_box(cells, colors, channels, active, 15, Y_BASE + 6, Z_FACE + 1, 18, Y_BASE + 7, Z_FACE + 1, skin, "skin_living")
			_fill_box(cells, colors, channels, active, 16, Y_BASE + 8, Z_FACE + 1, 17, Y_BASE + 9, Z_FACE + 1, skin, "skin_living")
			_fill_box(cells, colors, channels, active, 16, Y_BASE + 6, Z_FACE + 2, 17, Y_BASE + 7, Z_FACE + 2, tip_hi, "skin_living")
			_fill_box(cells, colors, channels, active, 15, Y_BASE + 5, Z_FACE, 18, Y_BASE + 5, Z_FACE, under_shade, "skin_living")
		"long_refined":
			_fill_box(cells, colors, channels, active, 16, Y_BASE + 5, Z_FACE + 1, 17, Y_BASE + 10, Z_FACE + 1, skin, "skin_living")
			_fill_box(cells, colors, channels, active, 16, Y_BASE + 6, Z_FACE + 2, 17, Y_BASE + 7, Z_FACE + 2, tip_hi, "skin_living")
			_fill_box(cells, colors, channels, active, 16, Y_BASE + 4, Z_FACE, 17, Y_BASE + 4, Z_FACE, under_shade, "skin_living")
		"short_soft":
			_fill_box(cells, colors, channels, active, 16, Y_BASE + 6, Z_FACE + 1, 17, Y_BASE + 7, Z_FACE + 1, tip_hi, "skin_living")
			_fill_box(cells, colors, channels, active, 16, Y_BASE + 5, Z_FACE, 17, Y_BASE + 5, Z_FACE, skin.lerp(skin_sh, 0.40), "skin_living")
		"noble_sharp":
			_fill_box(cells, colors, channels, active, 16, Y_BASE + 6, Z_FACE + 1, 17, Y_BASE + 10, Z_FACE + 1, skin, "skin_living")
			_fill_box(cells, colors, channels, active, 16, Y_BASE + 7, Z_FACE + 2, 17, Y_BASE + 7, Z_FACE + 2, tip_hi, "skin_living")
			_fill_box(cells, colors, channels, active, 16, Y_BASE + 5, Z_FACE, 17, Y_BASE + 5, Z_FACE, under_shade, "skin_living")
		"curved_hook":
			_fill_box(cells, colors, channels, active, 16, Y_BASE + 5, Z_FACE + 1, 17, Y_BASE + 10, Z_FACE + 1, skin, "skin_living")
			_fill_box(cells, colors, channels, active, 16, Y_BASE + 7, Z_FACE + 2, 17, Y_BASE + 9, Z_FACE + 2, skin_hi, "skin_living")
			_fill_box(cells, colors, channels, active, 16, Y_BASE + 5, Z_FACE + 2, 17, Y_BASE + 6, Z_FACE + 2, under_shade, "skin_living")
		_:
			# straight_classic
			_fill_box(cells, colors, channels, active, 16, Y_BASE + 6, Z_FACE + 1, 17, Y_BASE + 9, Z_FACE + 1, skin, "skin_living")
			_fill_box(cells, colors, channels, active, 16, Y_BASE + 6, Z_FACE + 2, 17, Y_BASE + 7, Z_FACE + 2, tip_hi, "skin_living")
			_vox_set(cells, colors, channels, active, 15, Y_BASE + 6, Z_FACE, alar_shade, "skin_living")
			_vox_set(cells, colors, channels, active, 18, Y_BASE + 6, Z_FACE, alar_shade, "skin_living")
			_fill_box(cells, colors, channels, active, 16, Y_BASE + 5, Z_FACE, 17, Y_BASE + 5, Z_FACE, under_shade, "skin_living")

	# 5. Mouth (10 orthogonal shapes x 12 lip colors + high-contrast Option-A 12 expressions!)
	var mouth_shape := str(expr["mouth_shape"])
	var oral_dark := Color("#5c262b")
	var tongue_col := Color("#a84c54")
	var tooth_col := Color("#f4eee4")
	var my := Y_BASE + 3
	var mw0 := 15
	var mw1 := 18
	if mouth_id == "wide_warm":
		mw0 = 14
		mw1 = 19
	elif mouth_id in ["pixel_line", "pixel_tiny", "heart_cupid"]:
		mw0 = 16
		mw1 = 17

	match mouth_shape:
		"smile":
			_fill_box(cells, colors, channels, active, 15, my, Z_FACE, 18, my, Z_FACE, lip_line, "skin_living")
			_vox_set(cells, colors, channels, active, 16, my, Z_FACE, lip_natural, "skin_living")
			_vox_set(cells, colors, channels, active, 17, my, Z_FACE, lip_natural, "skin_living")
			_vox_set(cells, colors, channels, active, 14, my + 1, Z_FACE, lip_natural, "skin_living")
			_vox_set(cells, colors, channels, active, 19, my + 1, Z_FACE, lip_natural, "skin_living")
			_vox_set(cells, colors, channels, active, 14, my, Z_FACE, lip_soft, "skin_living")
			_vox_set(cells, colors, channels, active, 19, my, Z_FACE, lip_soft, "skin_living")
			_fill_box(cells, colors, channels, active, 16, my - 1, Z_FACE, 17, my - 1, Z_FACE, lip_hi.lerp(skin, 0.28), "skin_living")
		"laugh_open":
			_clear_box(cells, 15, my - 1, Z_FACE, 18, my, Z_FACE)
			_fill_box(cells, colors, channels, active, 15, my - 1, Z_FACE - 2, 18, my, Z_FACE - 2, oral_dark, "skin_living")
			_fill_box(cells, colors, channels, active, 15, my, Z_FACE - 1, 18, my, Z_FACE - 1, tooth_col, "skin_living")
			_fill_box(cells, colors, channels, active, 15, my - 1, Z_FACE - 1, 18, my - 1, Z_FACE - 1, oral_dark, "skin_living")
			_vox_set(cells, colors, channels, active, 16, my - 1, Z_FACE - 1, tongue_col, "skin_living")
			_vox_set(cells, colors, channels, active, 17, my - 1, Z_FACE - 1, tongue_col, "skin_living")
			_vox_set(cells, colors, channels, active, 14, my, Z_FACE, lip_soft, "skin_living")
			_vox_set(cells, colors, channels, active, 19, my, Z_FACE, lip_soft, "skin_living")
			_fill_box(cells, colors, channels, active, 16, my - 2, Z_FACE, 17, my - 2, Z_FACE, lip_soft, "skin_living")
		"frown_open":
			_clear_box(cells, 15, my, Z_FACE, 18, my, Z_FACE)
			_fill_box(cells, colors, channels, active, 15, my, Z_FACE - 2, 18, my, Z_FACE - 2, oral_dark, "skin_living")
			_fill_box(cells, colors, channels, active, 15, my, Z_FACE - 1, 18, my, Z_FACE - 1, tooth_col, "skin_living")
			_vox_set(cells, colors, channels, active, 15, my, Z_FACE - 1, oral_dark.lerp(tooth_col, 0.42), "skin_living")
			_vox_set(cells, colors, channels, active, 18, my, Z_FACE - 1, oral_dark.lerp(tooth_col, 0.42), "skin_living")
			_vox_set(cells, colors, channels, active, 14, my - 1, Z_FACE, lip_line, "skin_living")
			_vox_set(cells, colors, channels, active, 19, my - 1, Z_FACE, lip_line, "skin_living")
		"o_open", "fear_open":
			_clear_box(cells, 16, my - 1, Z_FACE, 17, my, Z_FACE)
			_fill_box(cells, colors, channels, active, 16, my - 1, Z_FACE - 2, 17, my, Z_FACE - 2, oral_dark, "skin_living")
			_fill_box(cells, colors, channels, active, 16, my - 1, Z_FACE - 1, 17, my, Z_FACE - 1, oral_dark, "skin_living")
			_vox_set(cells, colors, channels, active, 15, my, Z_FACE, lip_soft, "skin_living")
			_vox_set(cells, colors, channels, active, 18, my, Z_FACE, lip_soft, "skin_living")
			_fill_box(cells, colors, channels, active, 16, my - 2, Z_FACE, 17, my - 2, Z_FACE, lip_soft, "skin_living")
		"talk_open":
			_clear_box(cells, 15, my - 1, Z_FACE, 18, my, Z_FACE)
			_fill_box(cells, colors, channels, active, 15, my - 1, Z_FACE - 2, 18, my, Z_FACE - 2, oral_dark, "skin_living")
			_fill_box(cells, colors, channels, active, 16, my, Z_FACE - 1, 17, my, Z_FACE - 1, tooth_col, "skin_living")
			_fill_box(cells, colors, channels, active, 15, my - 1, Z_FACE - 1, 18, my - 1, Z_FACE - 1, oral_dark, "skin_living")
			_vox_set(cells, colors, channels, active, 15, my, Z_FACE, lip_soft, "skin_living")
			_vox_set(cells, colors, channels, active, 18, my, Z_FACE, lip_soft, "skin_living")
			_fill_box(cells, colors, channels, active, 16, my - 2, Z_FACE, 17, my - 2, Z_FACE, lip_natural, "skin_living")
		"sad_down":
			_fill_box(cells, colors, channels, active, 16, my + 1, Z_FACE, 17, my + 1, Z_FACE, lip_line, "skin_living")
			_vox_set(cells, colors, channels, active, 15, my, Z_FACE, lip_soft, "skin_living")
			_vox_set(cells, colors, channels, active, 18, my, Z_FACE, lip_soft, "skin_living")
		"smirk_asym":
			_fill_box(cells, colors, channels, active, 15, my, Z_FACE, 18, my, Z_FACE, lip_line, "skin_living")
			_vox_set(cells, colors, channels, active, 18, my, Z_FACE, lip_natural, "skin_living")
			_vox_set(cells, colors, channels, active, 19, my + 1, Z_FACE, lip_natural, "skin_living")
			_vox_set(cells, colors, channels, active, 19, my, Z_FACE, lip_soft, "skin_living")
		"firm":
			_fill_box(cells, colors, channels, active, 15, my, Z_FACE, 18, my, Z_FACE, lip_line, "skin_living")
			_fill_box(cells, colors, channels, active, 16, my - 1, Z_FACE, 17, my - 1, Z_FACE, skin.lerp(skin_sh, 0.42), "skin_living")
		"relaxed_half":
			_clear_box(cells, 16, my, Z_FACE, 17, my, Z_FACE)
			_fill_box(cells, colors, channels, active, 16, my, Z_FACE - 1, 17, my, Z_FACE - 1, oral_dark, "skin_living")
			_vox_set(cells, colors, channels, active, 15, my, Z_FACE, lip_soft, "skin_living")
			_vox_set(cells, colors, channels, active, 18, my, Z_FACE, lip_soft, "skin_living")
		_:
			# Neutral / Blink-closed shaped by all 10 orthogonal mouth styles
			match mouth_id:
				"pixel_line":
					_fill_box(cells, colors, channels, active, 16, my, Z_FACE, 17, my, Z_FACE, lip_line, "skin_living")
				"pixel_tiny":
					_fill_box(cells, colors, channels, active, 16, my, Z_FACE, 17, my, Z_FACE, lip_natural, "skin_living")
				"full_sculpted":
					_fill_box(cells, colors, channels, active, 15, my, Z_FACE, 18, my, Z_FACE, lip_natural, "skin_living")
					_vox_set(cells, colors, channels, active, 15, my, Z_FACE, lip_soft, "skin_living")
					_vox_set(cells, colors, channels, active, 18, my, Z_FACE, lip_soft, "skin_living")
					_fill_box(cells, colors, channels, active, 16, my - 1, Z_FACE, 17, my - 1, Z_FACE, lip_hi.lerp(lip_natural, 0.35), "skin_living")
				"gentle_smile":
					_fill_box(cells, colors, channels, active, 15, my, Z_FACE, 18, my, Z_FACE, lip_natural, "skin_living")
					_vox_set(cells, colors, channels, active, 14, my + 1, Z_FACE, lip_soft, "skin_living")
					_vox_set(cells, colors, channels, active, 19, my + 1, Z_FACE, lip_soft, "skin_living")
				"stoic_flat":
					_fill_box(cells, colors, channels, active, 15, my, Z_FACE, 18, my, Z_FACE, lip_line, "skin_living")
				"smirk_corner":
					_fill_box(cells, colors, channels, active, 15, my, Z_FACE, 18, my, Z_FACE, lip_natural, "skin_living")
					_vox_set(cells, colors, channels, active, 19, my + 1, Z_FACE, lip_soft, "skin_living")
				"heart_cupid":
					_fill_box(cells, colors, channels, active, 16, my, Z_FACE, 17, my, Z_FACE, lip_natural, "skin_living")
					_vox_set(cells, colors, channels, active, 15, my, Z_FACE, lip_soft, "skin_living")
					_vox_set(cells, colors, channels, active, 18, my, Z_FACE, lip_soft, "skin_living")
					_fill_box(cells, colors, channels, active, 16, my - 1, Z_FACE, 17, my - 1, Z_FACE, lip_hi.lerp(skin, 0.25), "skin_living")
				"wide_warm":
					_fill_box(cells, colors, channels, active, mw0, my, Z_FACE, mw1, my, Z_FACE, lip_natural, "skin_living")
					_vox_set(cells, colors, channels, active, mw0, my, Z_FACE, lip_soft, "skin_living")
					_vox_set(cells, colors, channels, active, mw1, my, Z_FACE, lip_soft, "skin_living")
					_fill_box(cells, colors, channels, active, 16, my - 1, Z_FACE, 17, my - 1, Z_FACE, lip_hi.lerp(skin, 0.35), "skin_living")
				_:
					# natural_thin (and tusked_fierce base)
					_fill_box(cells, colors, channels, active, 15, my, Z_FACE, 18, my, Z_FACE, lip_line, "skin_living")
					_fill_box(cells, colors, channels, active, 16, my, Z_FACE, 17, my, Z_FACE, lip_natural, "skin_living")
					_fill_box(cells, colors, channels, active, 16, my - 1, Z_FACE, 17, my - 1, Z_FACE, skin.lerp(skin_sh, 0.36), "skin_living")
	if mouth_id == "tusked_fierce":
		_vox_set(cells, colors, channels, active, 14, my, Z_FACE + 1, tooth_col, "skin_living")
		_vox_set(cells, colors, channels, active, 19, my, Z_FACE + 1, tooth_col, "skin_living")

	return _bake_voxel_meshes(cells, colors, channels, active)


static func _paint_domed_hair_cap(
	cells: PackedInt32Array,
	colors: PackedColorArray,
	channels: PackedStringArray,
	active: PackedInt32Array,
	hair_base: Color,
	hair_hi: Color,
	hair_sh: Color,
	opts: Dictionary
) -> void:
	var crown_lift := float(opts.get("crown_lift", 2.5))
	var width_pad := float(opts.get("width_pad", 2.15))
	var front_cut_ly := float(opts.get("front_cut_ly", 15.2))
	var has_part := bool(opts.get("has_part", false))
	var part_x := float(opts.get("part_x", CX - 3.0))
	var nape_min_ly := int(opts.get("nape_min_ly", 5))
	var side_min_ly := int(opts.get("side_min_ly", 10))
	var cover_ears := bool(opts.get("cover_ears", false))
	var max_top_y := int(opts.get("max_top_y", GRID_H - 1))
	var mohawk_narrow := bool(opts.get("mohawk_narrow", false))

	var dome_cy := float(Y_BASE) + 12.6 + crown_lift * 0.36
	var dome_cz := float(Z_BACK) + 7.2
	var rx := 7.6 + width_pad
	var ry := 8.3 + crown_lift * 0.68
	var rz := 8.4 + width_pad * 0.70
	var exp_val := 2.22

	var x0 := maxi(0, int(floor(CX - rx - 0.5)))
	var x1 := mini(GRID_W - 1, int(ceil(CX + rx + 0.5)))
	var y0 := maxi(0, int(floor(dome_cy - ry - 0.5)))
	var y1 := mini(mini(GRID_H - 1, max_top_y), int(ceil(dome_cy + ry + 0.5)))
	var z0 := maxi(0, int(floor(dome_cz - rz - 0.5)))
	var z1 := mini(GRID_D - 1, int(ceil(dome_cz + rz + 0.5)))
	var inv_rx := 1.0 / maxf(rx, 0.05)
	var inv_ry := 1.0 / maxf(ry, 0.05)
	var inv_rz := 1.0 / maxf(rz, 0.05)

	for y in range(y0, y1 + 1):
		var ly := float(y - Y_BASE)
		if ly < float(nape_min_ly):
			continue
		var dy := absf((float(y) + 0.5 - dome_cy) * inv_ry)
		if dy > 1.03:
			continue
		var dy_p := pow(dy, exp_val)
		for z in range(z0, z1 + 1):
			var dz := absf((float(z) + 0.5 - dome_cz) * inv_rz)
			if dz > 1.03:
				continue
			var dz_p := pow(dz, exp_val)
			if dy_p + dz_p > 1.02:
				continue
			for x in range(x0, x1 + 1):
				var ax := absf((float(x) + 0.5) - CX)
				if mohawk_narrow and ax > 3.2:
					continue
				# Keep front face & eyes cleanly open
				if z >= Z_FACE - 2 and ly < front_cut_ly - maxf(0.0, (ax - 3.5) * 0.30):
					continue
				if z >= Z_FACE and ly < front_cut_ly:
					continue
				# Keep lower front cheeks open below side_min_ly
				if z >= Z_BACK + 9 and ly < float(side_min_ly):
					continue
				# Ear clearance for non-covering styles
				if not cover_ears and ly < float(maxi(11, side_min_ly)):
					if z >= Z_BACK + 3 and ax < 8.4:
						continue
					if z >= Z_BACK + 2 and ax >= 4.8 and ax < 8.3:
						continue
				# Taper back nape neatly toward neck
				if ly < float(nape_min_ly + 3) and z < Z_BACK + 2 and ax > 4.8 + (ly - float(nape_min_ly)) * 0.85:
					continue
				var dx := absf((float(x) + 0.5 - CX) * inv_rx)
				var d := pow(dx, exp_val) + dy_p + dz_p
				if d <= 1.01:
					if has_part and absf((float(x) + 0.5) - part_x) < 0.7 and ly >= 18.0 and z >= Z_BACK + 7 and d > 0.82:
						continue
					# Hollow interior skull cavity so hair does not overwrite inner face voxels
					if ax < 6.8 and z >= Z_BACK + 2 and z <= Z_FACE - 2 and ly >= 3.0 and ly <= 17.5:
						continue
					var col := _hair_strand_shade(hair_base, hair_hi, hair_sh, x, y, z)
					_vox_set(cells, colors, channels, active, x, y, z, col, "hair_strand")

	if has_part:
		var px := int(round(part_x))
		for z in range(Z_BACK + 7, Z_FACE - 1):
			for y in range(Y_BASE + 17, mini(Y_BASE + 23, max_top_y + 1)):
				var slot := _vox_get(cells, px, y, z)
				if slot != 0:
					colors[slot - 1] = _shade_color(colors[slot - 1], 0.78)


static func _paint_swept_fringe(
	cells: PackedInt32Array,
	colors: PackedColorArray,
	channels: PackedStringArray,
	active: PackedInt32Array,
	hair_base: Color,
	hair_hi: Color,
	hair_sh: Color,
	dir: float,
	fullness: float,
	max_top_y: int
) -> void:
	var zf := float(Z_FACE) + 0.6
	_paint_hair_lock_spline(cells, colors, channels, active, [
		{"x": CX - dir * 4.6, "y": float(Y_BASE) + 20.0, "z": zf - 1.5, "rx": 3.2, "ry": 1.9, "rz": 2.1},
		{"x": CX - dir * 0.5, "y": float(Y_BASE) + 18.4, "z": zf + 0.5, "rx": 3.6 * fullness, "ry": 1.85, "rz": 1.8},
		{"x": CX + dir * 3.2, "y": float(Y_BASE) + 16.2, "z": zf + 0.7, "rx": 2.6 * fullness, "ry": 1.45, "rz": 1.4},
		{"x": CX + dir * 6.4, "y": float(Y_BASE) + 14.4, "z": zf - 0.3, "rx": 1.6, "ry": 1.25, "rz": 1.2},
	], hair_base, hair_hi, hair_sh, "hair_strand", 2.25, false, max_top_y, true)
	_paint_hair_lock_spline(cells, colors, channels, active, [
		{"x": CX - dir * 5.2, "y": float(Y_BASE) + 18.6, "z": zf - 0.6, "rx": 2.1, "ry": 1.6, "rz": 1.5},
		{"x": CX - dir * 7.4, "y": float(Y_BASE) + 15.0, "z": zf - 0.9, "rx": 1.7, "ry": 1.6, "rz": 1.4},
		{"x": CX - dir * 8.1, "y": float(Y_BASE) + 12.2, "z": zf - 1.7, "rx": 1.3, "ry": 1.3, "rz": 1.2},
	], hair_base, hair_hi, hair_sh, "hair_strand", 2.2, false, max_top_y, true)


static func _paint_lateral_temple_volume(
	cells: PackedInt32Array,
	colors: PackedColorArray,
	channels: PackedStringArray,
	active: PackedInt32Array,
	hair_base: Color,
	hair_hi: Color,
	hair_sh: Color,
	end_ly: float,
	thickness: float,
	tuck_behind_ears: bool,
	max_top_y: int
) -> void:
	# Fuller proud lateral temple & cheek-framing volume (+1.5..+2.5 micro-vox proud so Front view never looks skin-tight!)
	var z_lock := float(Z_FACE) - (2.9 if tuck_behind_ears else 2.2)
	for sgn: float in [-1.0, 1.0]:
		_paint_hair_lock_spline(cells, colors, channels, active, [
			{"x": CX + sgn * 8.7, "y": float(Y_BASE) + 16.4, "z": z_lock - 1.0, "rx": 1.75 * thickness, "ry": 2.0, "rz": 2.4 * thickness},
			{"x": CX + sgn * 8.9, "y": float(Y_BASE) + 12.0, "z": z_lock, "rx": 1.65 * thickness, "ry": 1.9, "rz": 2.0 * thickness},
			{"x": CX + sgn * (8.2 - (10.0 - end_ly) * 0.06), "y": float(Y_BASE) + maxf(end_ly + 2.0, 6.0), "z": z_lock + 0.4, "rx": 1.35 * thickness, "ry": 1.6, "rz": 1.6 * thickness},
			{"x": CX + sgn * (7.5 - (10.0 - end_ly) * 0.05), "y": float(Y_BASE) + end_ly, "z": z_lock + 0.7, "rx": 1.05 * thickness, "ry": 1.15, "rz": 1.15 * thickness},
		], hair_base, hair_hi, hair_sh, "hair_strand", 2.25, false, max_top_y, true)


static func _build_v7_option3_hair_meshes(spec: Dictionary, variant: String) -> Dictionary:
	var hair_id := str(spec["hairstyle"])
	if hair_id == "clean_shaved":
		return {}
	var cells := PackedInt32Array()
	cells.resize(GRID_W * GRID_H * GRID_D)
	var colors := PackedColorArray()
	var channels := PackedStringArray()
	var active := PackedInt32Array()

	var hair_base := Color.from_string(str(spec["hair_hex"]), Color("#663c26"))
	var hair_hi := Color.from_string(str(spec["hair_hi_hex"]), hair_base.lightened(0.22))
	var hair_sh := Color.from_string(str(spec["hair_sh_hex"]), hair_base.darkened(0.28))
	var ribbon_col := Color("#b84038")
	var ribbon_hi := ribbon_col.lerp(Color("#ffd2c2"), 0.25)
	var brass_col := Color("#dba948")
	var brass_hi := Color("#f4cf76")
	var hat_clip := variant != "hair.default"
	var max_top_y := (Y_BASE + 18) if variant == "hair.under_helmet" else ((Y_BASE + 19) if hat_clip else (GRID_H - 1))
	var pad_scale := 0.74 if variant == "hair.under_helmet" else (0.86 if hat_clip else 1.0)
	var pointed_ears := bool(spec["pointed_ears"])

	match hair_id:
		"short_crop":
			_paint_domed_hair_cap(cells, colors, channels, active, hair_base, hair_hi, hair_sh, {
				"crown_lift": 2.4, "width_pad": 2.0 * pad_scale, "front_cut_ly": 15.2,
				"has_part": true, "part_x": CX - 3.6, "nape_min_ly": 6, "side_min_ly": 10, "max_top_y": max_top_y,
			})
			_paint_swept_fringe(cells, colors, channels, active, hair_base, hair_hi, hair_sh, 1.0, 1.05, max_top_y)
			if not hat_clip:
				_paint_hair_lock_spline(cells, colors, channels, active, [
					{"x": CX - 1.8, "y": float(Y_BASE) + 21.0, "z": float(Z_BACK) + 10.4, "rx": 3.0, "ry": 1.6, "rz": 2.8},
					{"x": CX + 1.8, "y": float(Y_BASE) + 21.6, "z": float(Z_BACK) + 13.0, "rx": 2.6, "ry": 1.5, "rz": 2.3},
					{"x": CX + 4.2, "y": float(Y_BASE) + 19.8, "z": float(Z_BACK) + 14.4, "rx": 1.6, "ry": 1.2, "rz": 1.5},
				], hair_base, hair_hi, hair_sh, "hair_strand", 2.3, false, max_top_y, false)
			for sgn: float in [-1.0, 1.0]:
				_paint_hair_lock_spline(cells, colors, channels, active, [
					{"x": CX + sgn * 8.6, "y": float(Y_BASE) + 15.2, "z": float(Z_BACK) + 9.8, "rx": 1.45 * pad_scale, "ry": 1.8, "rz": 1.9},
					{"x": CX + sgn * 8.2, "y": float(Y_BASE) + 10.6, "z": float(Z_BACK) + 10.4, "rx": 1.15 * pad_scale, "ry": 1.4, "rz": 1.4},
				], hair_base, hair_hi, hair_sh, "hair_strand", 2.3, false, max_top_y, true)

		"tousled_bangs":
			_paint_domed_hair_cap(cells, colors, channels, active, hair_base, hair_hi, hair_sh, {
				"crown_lift": 2.7, "width_pad": 2.25 * pad_scale, "front_cut_ly": 14.8,
				"nape_min_ly": 4, "side_min_ly": 9, "cover_ears": not pointed_ears, "max_top_y": max_top_y,
			})
			for tuft: Array in [[-4.8, 15.4, 1.9], [-1.6, 14.8, 2.2], [1.8, 15.0, 2.1], [5.0, 15.3, 1.8]]:
				_paint_hair_lock_spline(cells, colors, channels, active, [
					{"x": CX + float(tuft[0]) * 0.75, "y": float(Y_BASE) + 20.0, "z": float(Z_FACE) - 1.2, "rx": float(tuft[2]), "ry": 1.8, "rz": 1.9},
					{"x": CX + float(tuft[0]), "y": float(Y_BASE) + float(tuft[1]), "z": float(Z_FACE) + 0.8, "rx": float(tuft[2]) * 0.78, "ry": 1.4, "rz": 1.35},
				], hair_base, hair_hi, hair_sh, "hair_strand", 2.2, false, max_top_y, true)
			_paint_lateral_temple_volume(cells, colors, channels, active, hair_base, hair_hi, hair_sh, 7.0, 1.05 * pad_scale, pointed_ears, max_top_y)

		"slick_back":
			_paint_domed_hair_cap(cells, colors, channels, active, hair_base, hair_hi, hair_sh, {
				"crown_lift": 2.8, "width_pad": 2.0 * pad_scale, "front_cut_ly": 16.5,
				"nape_min_ly": 6, "side_min_ly": 11, "max_top_y": max_top_y,
			})
			if not hat_clip:
				_paint_hair_lock_spline(cells, colors, channels, active, [
					{"x": CX, "y": float(Y_BASE) + 19.6, "z": float(Z_FACE) - 0.6, "rx": 5.4, "ry": 1.9, "rz": 2.2},
					{"x": CX, "y": float(Y_BASE) + 21.8, "z": float(Z_BACK) + 10.2, "rx": 6.0, "ry": 2.1, "rz": 3.2},
					{"x": CX, "y": float(Y_BASE) + 18.8, "z": float(Z_BACK) + 2.4, "rx": 5.8, "ry": 2.0, "rz": 2.8},
				], hair_base, hair_hi, hair_sh, "hair_strand", 2.3, false, max_top_y, true)
			for sgn: float in [-1.0, 1.0]:
				_paint_hair_lock_spline(cells, colors, channels, active, [
					{"x": CX + sgn * 8.4, "y": float(Y_BASE) + 15.8, "z": float(Z_FACE) - 2.4, "rx": 1.45 * pad_scale, "ry": 1.9, "rz": 2.3},
					{"x": CX + sgn * 8.6, "y": float(Y_BASE) + 13.0, "z": float(Z_BACK) + 5.2, "rx": 1.45 * pad_scale, "ry": 1.8, "rz": 2.5},
				], hair_base, hair_hi, hair_sh, "hair_strand", 2.3, false, max_top_y, true)

		"side_swept":
			_paint_domed_hair_cap(cells, colors, channels, active, hair_base, hair_hi, hair_sh, {
				"crown_lift": 2.5, "width_pad": 2.2 * pad_scale, "front_cut_ly": 15.0,
				"has_part": true, "part_x": CX - 4.0, "nape_min_ly": 3, "side_min_ly": 8,
				"cover_ears": not pointed_ears, "max_top_y": max_top_y,
			})
			_paint_swept_fringe(cells, colors, channels, active, hair_base, hair_hi, hair_sh, 1.0, 1.15, max_top_y)
			_paint_hair_lock_spline(cells, colors, channels, active, [
				{"x": CX + 8.6, "y": float(Y_BASE) + 16.0, "z": float(Z_FACE) - 2.2, "rx": 1.9 * pad_scale, "ry": 2.1, "rz": 2.5},
				{"x": CX + 8.9, "y": float(Y_BASE) + 10.5, "z": float(Z_FACE) - 1.7, "rx": 1.8 * pad_scale, "ry": 2.0, "rz": 2.2},
				{"x": CX + 8.1, "y": float(Y_BASE) + 5.2, "z": float(Z_FACE) - 1.1, "rx": 1.45 * pad_scale, "ry": 1.8, "rz": 1.7},
				{"x": CX + 7.0, "y": float(Y_BASE) + 2.2, "z": float(Z_FACE) - 0.6, "rx": 1.1 * pad_scale, "ry": 1.2, "rz": 1.2},
			], hair_base, hair_hi, hair_sh, "hair_strand", 2.25, false, max_top_y, true)
			_paint_hair_lock_spline(cells, colors, channels, active, [
				{"x": CX - 8.5, "y": float(Y_BASE) + 15.8, "z": float(Z_FACE) - 3.0, "rx": 1.6 * pad_scale, "ry": 1.9, "rz": 2.1},
				{"x": CX - 8.6, "y": float(Y_BASE) + 10.2, "z": float(Z_FACE) - 2.8, "rx": 1.45 * pad_scale, "ry": 1.8, "rz": 1.8},
				{"x": CX - 7.7, "y": float(Y_BASE) + 5.8, "z": float(Z_FACE) - 2.4, "rx": 1.15 * pad_scale, "ry": 1.4, "rz": 1.3},
			], hair_base, hair_hi, hair_sh, "hair_strand", 2.25, false, max_top_y, true)
			_paint_hair_lock_spline(cells, colors, channels, active, [
				{"x": CX, "y": float(Y_BASE) + 10.0, "z": float(Z_BACK) + 0.4, "rx": 7.8, "ry": 2.8, "rz": 2.1},
				{"x": CX, "y": float(Y_BASE) + 4.5, "z": float(Z_BACK) - 0.3, "rx": 7.0, "ry": 2.4, "rz": 1.9},
				{"x": CX, "y": float(Y_BASE) + 1.6, "z": float(Z_BACK) - 0.5, "rx": 5.5, "ry": 1.5, "rz": 1.3},
			], hair_base, hair_hi, hair_sh, "hair_strand", 2.25, false, max_top_y, false)

		"high_ponytail":
			_paint_domed_hair_cap(cells, colors, channels, active, hair_base, hair_hi, hair_sh, {
				"crown_lift": 2.3, "width_pad": 2.0 * pad_scale, "front_cut_ly": 15.2,
				"has_part": true, "part_x": CX - 3.2, "nape_min_ly": 6, "side_min_ly": 10, "max_top_y": max_top_y,
			})
			_paint_swept_fringe(cells, colors, channels, active, hair_base, hair_hi, hair_sh, 1.0, 1.0, max_top_y)
			_paint_lateral_temple_volume(cells, colors, channels, active, hair_base, hair_hi, hair_sh, 4.8, 0.96 * pad_scale, pointed_ears, max_top_y)
			if not hat_clip:
				_fill_superellipsoid(cells, colors, channels, active, CX, float(Y_BASE) + 17.6, float(Z_BACK) - 0.4, 2.5, 1.6, 1.8, 2.3, ribbon_col, ribbon_hi, ribbon_col, "silk_trim", true, max_top_y)
				for sgn: float in [-1.0, 1.0]:
					_paint_hair_lock_spline(cells, colors, channels, active, [
						{"x": CX + sgn * 1.4, "y": float(Y_BASE) + 16.5, "z": float(Z_BACK) - 1.2, "rx": 0.85, "ry": 0.85, "rz": 0.8},
						{"x": CX + sgn * 2.5, "y": float(Y_BASE) + 13.2, "z": float(Z_BACK) - 2.5, "rx": 0.8, "ry": 0.8, "rz": 0.75},
					], ribbon_col, ribbon_hi, ribbon_col, "silk_trim", 2.3, true, max_top_y)
				_paint_hair_lock_spline(cells, colors, channels, active, [
					{"x": CX, "y": float(Y_BASE) + 18.2, "z": float(Z_BACK) - 0.8, "rx": 2.3, "ry": 2.1, "rz": 2.2},
					{"x": CX, "y": float(Y_BASE) + 19.5, "z": float(Z_BACK) - 3.4, "rx": 3.1, "ry": 2.5, "rz": 2.6},
					{"x": CX, "y": float(Y_BASE) + 16.2, "z": float(Z_BACK) - 6.0, "rx": 3.5, "ry": 2.7, "rz": 2.6},
					{"x": CX, "y": float(Y_BASE) + 10.5, "z": float(Z_BACK) - 7.4, "rx": 3.3, "ry": 2.5, "rz": 2.3},
					{"x": CX, "y": float(Y_BASE) + 5.2, "z": float(Z_BACK) - 7.0, "rx": 2.4, "ry": 1.9, "rz": 1.7},
					{"x": CX, "y": float(Y_BASE) + 1.8, "z": float(Z_BACK) - 5.8, "rx": 1.4, "ry": 1.2, "rz": 1.1},
				], hair_base, hair_hi, hair_sh, "hair_strand", 2.15, false, max_top_y)

		"twin_tails":
			_paint_domed_hair_cap(cells, colors, channels, active, hair_base, hair_hi, hair_sh, {
				"crown_lift": 2.3, "width_pad": 2.05 * pad_scale, "front_cut_ly": 14.8,
				"has_part": true, "part_x": CX, "nape_min_ly": 6, "side_min_ly": 10, "max_top_y": max_top_y,
			})
			for sgn: float in [-1.0, 1.0]:
				_paint_hair_lock_spline(cells, colors, channels, active, [
					{"x": CX + sgn * 1.0, "y": float(Y_BASE) + 19.4, "z": float(Z_FACE) - 0.5, "rx": 2.2, "ry": 1.6, "rz": 1.7},
					{"x": CX + sgn * 3.6, "y": float(Y_BASE) + 16.8, "z": float(Z_FACE) + 0.6, "rx": 2.3, "ry": 1.5, "rz": 1.4},
					{"x": CX + sgn * 6.2, "y": float(Y_BASE) + 14.5, "z": float(Z_FACE), "rx": 1.6, "ry": 1.3, "rz": 1.2},
				], hair_base, hair_hi, hair_sh, "hair_strand", 2.2, false, max_top_y, true)
			_paint_lateral_temple_volume(cells, colors, channels, active, hair_base, hair_hi, hair_sh, 5.5, 0.92 * pad_scale, pointed_ears, max_top_y)
			if not hat_clip:
				for sgn: float in [-1.0, 1.0]:
					_fill_superellipsoid(cells, colors, channels, active, CX + sgn * 9.0, float(Y_BASE) + 16.4, float(Z_BACK) + 4.2, 1.5, 1.5, 1.7, 2.3, ribbon_col, ribbon_hi, ribbon_col, "silk_trim", true, max_top_y)
					_paint_hair_lock_spline(cells, colors, channels, active, [
						{"x": CX + sgn * 9.6, "y": float(Y_BASE) + 16.8, "z": float(Z_BACK) + 3.8, "rx": 1.9, "ry": 1.9, "rz": 2.0},
						{"x": CX + sgn * 11.8, "y": float(Y_BASE) + 15.8, "z": float(Z_BACK) + 2.4, "rx": 2.3, "ry": 2.3, "rz": 2.3},
						{"x": CX + sgn * 13.0, "y": float(Y_BASE) + 11.4, "z": float(Z_BACK) + 1.5, "rx": 2.5, "ry": 2.4, "rz": 2.3},
						{"x": CX + sgn * 12.4, "y": float(Y_BASE) + 6.2, "z": float(Z_BACK) + 2.2, "rx": 2.1, "ry": 1.9, "rz": 1.8},
						{"x": CX + sgn * 13.1, "y": float(Y_BASE) + 2.5, "z": float(Z_BACK) + 3.0, "rx": 1.3, "ry": 1.2, "rz": 1.15},
					], hair_base, hair_hi, hair_sh, "hair_strand", 2.15, false, max_top_y)

		"braided_crown":
			_paint_domed_hair_cap(cells, colors, channels, active, hair_base, hair_hi, hair_sh, {
				"crown_lift": 1.9, "width_pad": 2.0 * pad_scale, "front_cut_ly": 15.4,
				"has_part": true, "part_x": CX, "nape_min_ly": 5, "side_min_ly": 10, "max_top_y": max_top_y,
			})
			for sgn: float in [-1.0, 1.0]:
				_paint_hair_lock_spline(cells, colors, channels, active, [
					{"x": CX + sgn * 1.4, "y": float(Y_BASE) + 19.2, "z": float(Z_FACE) - 0.5, "rx": 2.1, "ry": 1.4, "rz": 1.4},
					{"x": CX + sgn * 5.0, "y": float(Y_BASE) + 16.6, "z": float(Z_FACE) - 0.2, "rx": 2.0, "ry": 1.35, "rz": 1.25},
					{"x": CX + sgn * 7.8, "y": float(Y_BASE) + 13.4, "z": float(Z_FACE) - 1.6, "rx": 1.55, "ry": 1.55, "rz": 1.4},
				], hair_base, hair_hi, hair_sh, "hair_strand", 2.3, false, max_top_y, true)
			_paint_lateral_temple_volume(cells, colors, channels, active, hair_base, hair_hi, hair_sh, 5.8, 0.90 * pad_scale, pointed_ears, max_top_y)
			if not hat_clip:
				for seg in range(28):
					var ang := (float(seg) / 28.0) * TAU
					var bx := CX + cos(ang) * 8.5
					var bz := float(Z_BACK) + 7.4 + sin(ang) * 8.3
					var by := float(Y_BASE) + 19.2 + sin(ang) * 0.55
					var plait := sin(ang * 6.0)
					var pbase := hair_base.lerp(hair_hi, 0.24) if plait > 0.25 else (hair_base.lerp(hair_sh, 0.18) if plait < -0.25 else hair_base)
					_fill_superellipsoid(cells, colors, channels, active, bx, by, bz, 1.55, 1.4, 1.55, 2.3, pbase, hair_hi, hair_sh, "hair_strand", false, max_top_y)
				_fill_superellipsoid(cells, colors, channels, active, CX, float(Y_BASE) + 19.8, float(Z_FACE) + 0.3, 1.6, 1.0, 0.9, 2.3, brass_hi, brass_hi, brass_col, "brass_metal", true, max_top_y)
			_fill_superellipsoid(cells, colors, channels, active, CX, float(Y_BASE) + 8.5, float(Z_BACK) - 1.5, 3.8, 2.9, 2.5, 2.25, hair_base, hair_hi, hair_sh, "hair_strand", false, max_top_y)

		"long_straight":
			_paint_domed_hair_cap(cells, colors, channels, active, hair_base, hair_hi, hair_sh, {
				"crown_lift": 2.4, "width_pad": 2.25 * pad_scale, "front_cut_ly": 15.0,
				"has_part": true, "part_x": CX - 1.8, "nape_min_ly": 1, "side_min_ly": 6,
				"cover_ears": not pointed_ears, "max_top_y": max_top_y,
			})
			_paint_swept_fringe(cells, colors, channels, active, hair_base, hair_hi, hair_sh, 1.0, 1.0, max_top_y)
			for sgn: float in [-1.0, 1.0]:
				_paint_hair_lock_spline(cells, colors, channels, active, [
					{"x": CX + sgn * 8.8, "y": float(Y_BASE) + 15.5, "z": float(Z_FACE) - 2.5, "rx": 1.85 * pad_scale, "ry": 2.1, "rz": 2.5},
					{"x": CX + sgn * 9.0, "y": float(Y_BASE) + 9.0, "z": float(Z_FACE) - 2.3, "rx": 1.8 * pad_scale, "ry": 2.2, "rz": 2.4},
					{"x": CX + sgn * 8.6, "y": float(Y_BASE) + 2.5, "z": float(Z_FACE) - 1.9, "rx": 1.65 * pad_scale, "ry": 2.0, "rz": 2.1},
					{"x": CX + sgn * 8.0, "y": float(Y_BASE) - 3.0, "z": float(Z_FACE) - 1.4, "rx": 1.35 * pad_scale, "ry": 1.6, "rz": 1.5},
					{"x": CX + sgn * 7.4, "y": float(Y_BASE) - 5.4, "z": float(Z_FACE) - 1.0, "rx": 1.05 * pad_scale, "ry": 1.1, "rz": 1.1},
				], hair_base, hair_hi, hair_sh, "hair_strand", 2.25, false, max_top_y)
			for panel: Array in [[-4.3, -4.8, -0.4], [0.0, -6.0, -0.9], [4.3, -4.8, -0.4]]:
				var ox_p: float = panel[0]
				var drop_p: float = panel[1]
				var zw_p: float = panel[2]
				_paint_hair_lock_spline(cells, colors, channels, active, [
					{"x": CX + ox_p, "y": float(Y_BASE) + 12.0, "z": float(Z_BACK) + 0.6, "rx": 3.4, "ry": 2.6, "rz": 2.1},
					{"x": CX + ox_p * 1.03, "y": float(Y_BASE) + 5.0, "z": float(Z_BACK) - 0.3 + zw_p * 0.4, "rx": 3.3, "ry": 2.6, "rz": 2.0},
					{"x": CX + ox_p * 1.05, "y": float(Y_BASE) - 1.4, "z": float(Z_BACK) - 0.9 + zw_p, "rx": 2.9, "ry": 2.2, "rz": 1.8},
					{"x": CX + ox_p, "y": float(Y_BASE) + drop_p, "z": float(Z_BACK) - 0.5 + zw_p, "rx": 2.0, "ry": 1.5, "rz": 1.35},
				], hair_base, hair_hi, hair_sh, "hair_strand", 2.25, false, max_top_y)

		"wavy_shoulder":
			_paint_domed_hair_cap(cells, colors, channels, active, hair_base, hair_hi, hair_sh, {
				"crown_lift": 2.5, "width_pad": 2.35 * pad_scale, "front_cut_ly": 15.0,
				"has_part": true, "part_x": CX - 2.4, "nape_min_ly": 2, "side_min_ly": 6,
				"cover_ears": not pointed_ears, "max_top_y": max_top_y,
			})
			_paint_swept_fringe(cells, colors, channels, active, hair_base, hair_hi, hair_sh, 1.0, 1.06, max_top_y)
			for sgn: float in [-1.0, 1.0]:
				_paint_hair_lock_spline(cells, colors, channels, active, [
					{"x": CX + sgn * 8.8, "y": float(Y_BASE) + 15.6, "z": float(Z_FACE) - 2.5, "rx": 1.85 * pad_scale, "ry": 2.1, "rz": 2.6},
					{"x": CX + sgn * 9.8, "y": float(Y_BASE) + 10.6, "z": float(Z_FACE) - 1.8, "rx": 2.0 * pad_scale, "ry": 2.2, "rz": 2.5},
					{"x": CX + sgn * 8.5, "y": float(Y_BASE) + 5.6, "z": float(Z_FACE) - 2.4, "rx": 1.85 * pad_scale, "ry": 2.0, "rz": 2.3},
					{"x": CX + sgn * 9.6, "y": float(Y_BASE) + 1.2, "z": float(Z_FACE) - 1.4, "rx": 1.65 * pad_scale, "ry": 1.6, "rz": 1.8},
				], hair_base, hair_hi, hair_sh, "hair_strand", 2.15, false, max_top_y)
			for wx: float in [-4.5, 0.0, 4.5]:
				_paint_hair_lock_spline(cells, colors, channels, active, [
					{"x": CX + wx, "y": float(Y_BASE) + 11.5, "z": float(Z_BACK) + 0.4, "rx": 3.4, "ry": 2.5, "rz": 2.2},
					{"x": CX + wx * 1.08, "y": float(Y_BASE) + 6.0, "z": float(Z_BACK) - 1.0, "rx": 3.4, "ry": 2.4, "rz": 2.3},
					{"x": CX + wx * 0.98, "y": float(Y_BASE) + 1.0, "z": float(Z_BACK) + 0.2, "rx": 2.8, "ry": 1.8, "rz": 1.9},
				], hair_base, hair_hi, hair_sh, "hair_strand", 2.15, false, max_top_y)

		"bob_cut":
			_paint_domed_hair_cap(cells, colors, channels, active, hair_base, hair_hi, hair_sh, {
				"crown_lift": 2.5, "width_pad": 2.35 * pad_scale, "front_cut_ly": 14.6,
				"has_part": true, "part_x": CX - 2.6, "nape_min_ly": 4, "side_min_ly": 5,
				"cover_ears": true, "max_top_y": max_top_y,
			})
			_paint_swept_fringe(cells, colors, channels, active, hair_base, hair_hi, hair_sh, 1.0, 1.10, max_top_y)
			for sgn: float in [-1.0, 1.0]:
				_paint_hair_lock_spline(cells, colors, channels, active, [
					{"x": CX + sgn * 9.0, "y": float(Y_BASE) + 15.2, "z": float(Z_BACK) + 9.2, "rx": 2.0 * pad_scale, "ry": 2.2, "rz": 3.8},
					{"x": CX + sgn * 9.4, "y": float(Y_BASE) + 9.6, "z": float(Z_BACK) + 9.4, "rx": 2.1 * pad_scale, "ry": 2.3, "rz": 4.0},
					{"x": CX + sgn * 8.6, "y": float(Y_BASE) + 5.4, "z": float(Z_BACK) + 10.2, "rx": 1.8 * pad_scale, "ry": 1.9, "rz": 3.5},
					{"x": CX + sgn * 7.2, "y": float(Y_BASE) + 3.6, "z": float(Z_BACK) + 11.4, "rx": 1.35 * pad_scale, "ry": 1.35, "rz": 2.5},
				], hair_base, hair_hi, hair_sh, "hair_strand", 2.25, false, max_top_y)
			_paint_hair_lock_spline(cells, colors, channels, active, [
				{"x": CX, "y": float(Y_BASE) + 10.5, "z": float(Z_BACK) + 0.4, "rx": 8.6, "ry": 2.8, "rz": 2.3},
				{"x": CX, "y": float(Y_BASE) + 6.2, "z": float(Z_BACK) - 0.1, "rx": 8.0, "ry": 2.2, "rz": 2.1},
				{"x": CX, "y": float(Y_BASE) + 4.2, "z": float(Z_BACK) + 1.0, "rx": 6.8, "ry": 1.5, "rz": 1.7},
			], hair_base, hair_hi, hair_sh, "hair_strand", 2.25, false, max_top_y)

		"raider_mohawk":
			_paint_domed_hair_cap(cells, colors, channels, active, hair_base, hair_hi, hair_sh, {
				"crown_lift": 1.8, "width_pad": 1.2 * pad_scale, "front_cut_ly": 15.8,
				"nape_min_ly": 6, "side_min_ly": 15, "mohawk_narrow": true, "max_top_y": max_top_y,
			})
			if not hat_clip:
				for spike: Array in [[Z_FACE - 2.0, 24.5, 2.2], [Z_BACK + 10.2, 26.2, 2.4], [Z_BACK + 6.2, 25.4, 2.3], [Z_BACK + 2.4, 22.8, 2.0]]:
					_paint_hair_lock_spline(cells, colors, channels, active, [
						{"x": CX, "y": float(Y_BASE) + 19.0, "z": float(spike[0]), "rx": float(spike[2]), "ry": 2.2, "rz": 2.2},
						{"x": CX, "y": float(Y_BASE) + float(spike[1]), "z": float(spike[0]) - 0.8, "rx": float(spike[2]) * 0.65, "ry": 1.8, "rz": 1.6},
					], hair_base, hair_hi, hair_sh, "hair_strand", 2.15, false, max_top_y)
			_paint_hair_lock_spline(cells, colors, channels, active, [
				{"x": CX, "y": float(Y_BASE) + 14.0, "z": float(Z_BACK) - 0.4, "rx": 2.4, "ry": 2.4, "rz": 1.8},
				{"x": CX, "y": float(Y_BASE) + 6.5, "z": float(Z_BACK) - 1.2, "rx": 1.8, "ry": 2.0, "rz": 1.4},
			], hair_base, hair_hi, hair_sh, "hair_strand", 2.2, false, max_top_y)

		"wild_mane":
			_paint_domed_hair_cap(cells, colors, channels, active, hair_base, hair_hi, hair_sh, {
				"crown_lift": 3.4, "width_pad": 2.5 * pad_scale, "front_cut_ly": 14.8,
				"nape_min_ly": 1, "side_min_ly": 4, "cover_ears": true, "max_top_y": max_top_y,
			})
			_paint_swept_fringe(cells, colors, channels, active, hair_base, hair_hi, hair_sh, -1.0, 1.15, max_top_y)
			for sgn: float in [-1.0, 1.0]:
				_paint_hair_lock_spline(cells, colors, channels, active, [
					{"x": CX + sgn * 8.8, "y": float(Y_BASE) + 18.0, "z": float(Z_BACK) + 8.6, "rx": 2.4 * pad_scale, "ry": 2.6, "rz": 3.6},
					{"x": CX + sgn * 10.6, "y": float(Y_BASE) + 11.5, "z": float(Z_BACK) + 7.2, "rx": 2.6 * pad_scale, "ry": 2.8, "rz": 3.5},
					{"x": CX + sgn * 10.2, "y": float(Y_BASE) + 4.5, "z": float(Z_BACK) + 6.2, "rx": 2.2 * pad_scale, "ry": 2.4, "rz": 2.8},
					{"x": CX + sgn * 9.0, "y": float(Y_BASE) - 1.5, "z": float(Z_BACK) + 5.8, "rx": 1.6 * pad_scale, "ry": 1.8, "rz": 2.0},
				], hair_base, hair_hi, hair_sh, "hair_strand", 2.1, false, max_top_y)
			for mx: float in [-5.4, 0.0, 5.4]:
				_paint_hair_lock_spline(cells, colors, channels, active, [
					{"x": CX + mx, "y": float(Y_BASE) + 15.0, "z": float(Z_BACK) - 0.5, "rx": 3.8, "ry": 2.8, "rz": 2.4},
					{"x": CX + mx * 1.12, "y": float(Y_BASE) + 6.0, "z": float(Z_BACK) - 2.2, "rx": 3.8, "ry": 2.8, "rz": 2.5},
					{"x": CX + mx * 1.05, "y": float(Y_BASE) - 3.2, "z": float(Z_BACK) - 1.8, "rx": 2.5, "ry": 2.0, "rz": 1.8},
				], hair_base, hair_hi, hair_sh, "hair_strand", 2.1, false, max_top_y)

		"elven_cascades":
			_paint_domed_hair_cap(cells, colors, channels, active, hair_base, hair_hi, hair_sh, {
				"crown_lift": 2.2, "width_pad": 2.05 * pad_scale, "front_cut_ly": 15.2,
				"has_part": true, "part_x": CX, "nape_min_ly": 1, "side_min_ly": 7,
				"cover_ears": false, "max_top_y": max_top_y,
			})
			for sgn: float in [-1.0, 1.0]:
				_paint_hair_lock_spline(cells, colors, channels, active, [
					{"x": CX + sgn * 1.4, "y": float(Y_BASE) + 19.4, "z": float(Z_FACE) - 0.4, "rx": 2.0, "ry": 1.5, "rz": 1.5},
					{"x": CX + sgn * 5.4, "y": float(Y_BASE) + 16.4, "z": float(Z_FACE) - 0.2, "rx": 1.8, "ry": 1.4, "rz": 1.4},
					{"x": CX + sgn * 8.4, "y": float(Y_BASE) + 13.0, "z": float(Z_BACK) + 5.2, "rx": 1.5, "ry": 1.6, "rz": 1.6},
					{"x": CX + sgn * 8.6, "y": float(Y_BASE) + 4.0, "z": float(Z_BACK) + 4.0, "rx": 1.6, "ry": 2.2, "rz": 1.8},
					{"x": CX + sgn * 7.8, "y": float(Y_BASE) - 4.8, "z": float(Z_BACK) + 4.4, "rx": 1.2, "ry": 1.6, "rz": 1.3},
				], hair_base, hair_hi, hair_sh, "hair_strand", 2.25, false, max_top_y, true)
				_fill_superellipsoid(cells, colors, channels, active, CX + sgn * 8.4, float(Y_BASE) + 14.0, float(Z_BACK) + 4.8, 1.0, 0.9, 1.0, 2.3, brass_hi, brass_hi, brass_col, "brass_metal", true, max_top_y)
			for ex_p: float in [-4.0, 0.0, 4.0]:
				_paint_hair_lock_spline(cells, colors, channels, active, [
					{"x": CX + ex_p, "y": float(Y_BASE) + 12.0, "z": float(Z_BACK) + 0.4, "rx": 3.2, "ry": 2.6, "rz": 2.0},
					{"x": CX + ex_p, "y": float(Y_BASE) + 3.0, "z": float(Z_BACK) - 0.8, "rx": 3.0, "ry": 2.4, "rz": 1.9},
					{"x": CX + ex_p * 0.95, "y": float(Y_BASE) - 6.0, "z": float(Z_BACK) - 0.4, "rx": 2.1, "ry": 1.6, "rz": 1.4},
				], hair_base, hair_hi, hair_sh, "hair_strand", 2.25, false, max_top_y)

		"dwarven_double_braid":
			_paint_domed_hair_cap(cells, colors, channels, active, hair_base, hair_hi, hair_sh, {
				"crown_lift": 2.3, "width_pad": 2.3 * pad_scale, "front_cut_ly": 15.6,
				"has_part": true, "part_x": CX, "nape_min_ly": 4, "side_min_ly": 9,
				"cover_ears": true, "max_top_y": max_top_y,
			})
			for sgn: float in [-1.0, 1.0]:
				_paint_hair_lock_spline(cells, colors, channels, active, [
					{"x": CX + sgn * 8.8, "y": float(Y_BASE) + 15.0, "z": float(Z_FACE) - 2.4, "rx": 2.0 * pad_scale, "ry": 2.1, "rz": 2.2},
					{"x": CX + sgn * 9.0, "y": float(Y_BASE) + 8.0, "z": float(Z_FACE) - 1.4, "rx": 1.9 * pad_scale, "ry": 2.0, "rz": 1.9},
					{"x": CX + sgn * 8.4, "y": float(Y_BASE) + 1.0, "z": float(Z_FACE) - 0.5, "rx": 1.7 * pad_scale, "ry": 1.8, "rz": 1.7},
					{"x": CX + sgn * 8.0, "y": float(Y_BASE) - 3.6, "z": float(Z_FACE) - 0.2, "rx": 1.25 * pad_scale, "ry": 1.3, "rz": 1.3},
				], hair_base, hair_hi, hair_sh, "hair_strand", 2.3, false, max_top_y)
				_fill_superellipsoid(cells, colors, channels, active, CX + sgn * 8.3, float(Y_BASE) - 0.6, float(Z_FACE) - 0.4, 1.75, 1.0, 1.75, 2.3, brass_hi, brass_hi, brass_col, "brass_metal", true, max_top_y)
				_fill_superellipsoid(cells, colors, channels, active, CX + sgn * 8.7, float(Y_BASE) + 6.0, float(Z_FACE) - 1.2, 1.85, 0.9, 1.85, 2.3, brass_col, brass_hi, brass_col, "brass_metal", true, max_top_y)

		"samurai_topknot":
			_paint_domed_hair_cap(cells, colors, channels, active, hair_base, hair_hi, hair_sh, {
				"crown_lift": 1.9, "width_pad": 1.95 * pad_scale, "front_cut_ly": 16.2,
				"nape_min_ly": 7, "side_min_ly": 11, "max_top_y": max_top_y,
			})
			_paint_lateral_temple_volume(cells, colors, channels, active, hair_base, hair_hi, hair_sh, 9.2, 0.90 * pad_scale, pointed_ears, max_top_y)
			if not hat_clip:
				_fill_superellipsoid(cells, colors, channels, active, CX, float(Y_BASE) + 22.0, float(Z_BACK) + 6.2, 3.1, 2.6, 3.1, 2.15, hair_base, hair_hi, hair_sh, "hair_strand", false, max_top_y)
				_fill_superellipsoid(cells, colors, channels, active, CX, float(Y_BASE) + 20.2, float(Z_BACK) + 6.2, 2.7, 0.95, 2.7, 2.3, ribbon_col, ribbon_hi, ribbon_col, "silk_trim", true, max_top_y)
				_paint_hair_lock_spline(cells, colors, channels, active, [
					{"x": CX, "y": float(Y_BASE) + 22.0, "z": float(Z_BACK) + 4.4, "rx": 1.9, "ry": 1.6, "rz": 1.7},
					{"x": CX, "y": float(Y_BASE) + 20.8, "z": float(Z_BACK) + 1.4, "rx": 1.7, "ry": 1.4, "rz": 1.5},
					{"x": CX, "y": float(Y_BASE) + 18.2, "z": float(Z_BACK) - 0.6, "rx": 1.25, "ry": 1.1, "rz": 1.1},
				], hair_base, hair_hi, hair_sh, "hair_strand", 2.3, false, max_top_y)
				_fill_box(cells, colors, channels, active, int(CX) - 5, Y_BASE + 22, Z_BACK + 6, int(CX) + 4, Y_BASE + 22, Z_BACK + 6, brass_col, "brass_metal")
				_vox_set(cells, colors, channels, active, int(CX) - 5, Y_BASE + 22, Z_BACK + 6, brass_hi, "brass_metal")
				_vox_set(cells, colors, channels, active, int(CX) + 4, Y_BASE + 22, Z_BACK + 6, brass_hi, "brass_metal")

		"half_up_ribbon":
			_paint_domed_hair_cap(cells, colors, channels, active, hair_base, hair_hi, hair_sh, {
				"crown_lift": 2.4, "width_pad": 2.2 * pad_scale, "front_cut_ly": 15.0,
				"has_part": true, "part_x": CX - 2.0, "nape_min_ly": 1, "side_min_ly": 6,
				"cover_ears": not pointed_ears, "max_top_y": max_top_y,
			})
			_paint_swept_fringe(cells, colors, channels, active, hair_base, hair_hi, hair_sh, 1.0, 1.04, max_top_y)
			_paint_lateral_temple_volume(cells, colors, channels, active, hair_base, hair_hi, hair_sh, 2.0, 1.05 * pad_scale, pointed_ears, max_top_y)
			for hx: float in [-4.0, 0.0, 4.0]:
				_paint_hair_lock_spline(cells, colors, channels, active, [
					{"x": CX + hx, "y": float(Y_BASE) + 12.0, "z": float(Z_BACK) + 0.5, "rx": 3.3, "ry": 2.5, "rz": 2.0},
					{"x": CX + hx, "y": float(Y_BASE) + 3.5, "z": float(Z_BACK) - 0.5, "rx": 3.1, "ry": 2.3, "rz": 1.8},
					{"x": CX + hx, "y": float(Y_BASE) - 3.0, "z": float(Z_BACK) - 0.2, "rx": 2.2, "ry": 1.6, "rz": 1.4},
				], hair_base, hair_hi, hair_sh, "hair_strand", 2.2, false, max_top_y)
			_fill_superellipsoid(cells, colors, channels, active, CX, float(Y_BASE) + 14.8, float(Z_BACK) - 0.6, 3.6, 1.4, 1.4, 2.3, ribbon_col, ribbon_hi, ribbon_col, "silk_trim", true, max_top_y)
			for sgn: float in [-1.0, 1.0]:
				_paint_hair_lock_spline(cells, colors, channels, active, [
					{"x": CX + sgn * 1.8, "y": float(Y_BASE) + 14.0, "z": float(Z_BACK) - 1.2, "rx": 0.9, "ry": 0.9, "rz": 0.8},
					{"x": CX + sgn * 3.0, "y": float(Y_BASE) + 8.6, "z": float(Z_BACK) - 2.0, "rx": 0.85, "ry": 0.85, "rz": 0.75},
				], ribbon_col, ribbon_hi, ribbon_col, "silk_trim", 2.3, true, max_top_y)

		"textured_coils":
			_paint_domed_hair_cap(cells, colors, channels, active, hair_base, hair_hi, hair_sh, {
				"crown_lift": 3.6, "width_pad": 2.5 * pad_scale, "front_cut_ly": 15.2,
				"nape_min_ly": 4, "side_min_ly": 7, "cover_ears": true, "max_top_y": max_top_y,
			})
			if not hat_clip:
				for lobe: Array in [[-5.5, 20.5, Z_BACK + 8.0, 4.4], [5.5, 20.5, Z_BACK + 8.0, 4.4], [0.0, 22.0, Z_BACK + 7.2, 5.0], [-7.5, 14.5, Z_BACK + 7.0, 3.4], [7.5, 14.5, Z_BACK + 7.0, 3.4], [0.0, 15.0, Z_BACK + 1.2, 4.5]]:
					_fill_superellipsoid(cells, colors, channels, active, CX + float(lobe[0]), float(Y_BASE) + float(lobe[1]), float(lobe[2]), float(lobe[3]) * pad_scale, float(lobe[3]) * 0.85, float(lobe[3]) * 0.85, 2.05, hair_base, hair_hi, hair_sh, "hair_strand", false, max_top_y, true)

		"noble_curls":
			_paint_domed_hair_cap(cells, colors, channels, active, hair_base, hair_hi, hair_sh, {
				"crown_lift": 2.8, "width_pad": 2.3 * pad_scale, "front_cut_ly": 15.2,
				"has_part": true, "part_x": CX - 2.2, "nape_min_ly": 3, "side_min_ly": 7,
				"cover_ears": not pointed_ears, "max_top_y": max_top_y,
			})
			_paint_swept_fringe(cells, colors, channels, active, hair_base, hair_hi, hair_sh, 1.0, 1.08, max_top_y)
			for sgn: float in [-1.0, 1.0]:
				for ry_i in range(4):
					var cy_r := float(Y_BASE) + 14.0 - float(ry_i) * 3.8
					var sway := sin(float(ry_i) * 1.9) * 1.1
					_fill_superellipsoid(cells, colors, channels, active, CX + sgn * (9.2 + sway * 0.5), cy_r, float(Z_FACE) - 2.4 + sway * 0.6, 2.1 * pad_scale, 2.1, 2.2, 2.05, hair_base, hair_hi, hair_sh, "hair_strand", false, max_top_y)
			for bx_c: float in [-4.4, 0.0, 4.4]:
				for by_i in range(3):
					_fill_superellipsoid(cells, colors, channels, active, CX + bx_c, float(Y_BASE) + 11.0 - float(by_i) * 3.8, float(Z_BACK) - 0.6 - float(by_i % 2) * 0.8, 3.0, 2.3, 2.2, 2.05, hair_base, hair_hi, hair_sh, "hair_strand", false, max_top_y)

		"ranger_shag":
			_paint_domed_hair_cap(cells, colors, channels, active, hair_base, hair_hi, hair_sh, {
				"crown_lift": 2.6, "width_pad": 2.25 * pad_scale, "front_cut_ly": 14.8,
				"has_part": true, "part_x": CX + 2.4, "nape_min_ly": 2, "side_min_ly": 8,
				"cover_ears": not pointed_ears, "max_top_y": max_top_y,
			})
			_paint_swept_fringe(cells, colors, channels, active, hair_base, hair_hi, hair_sh, -1.0, 1.10, max_top_y)
			_paint_lateral_temple_volume(cells, colors, channels, active, hair_base, hair_hi, hair_sh, 5.2, 1.12 * pad_scale, pointed_ears, max_top_y)
			for rx_t: float in [-4.8, -1.6, 1.6, 4.8]:
				_paint_hair_lock_spline(cells, colors, channels, active, [
					{"x": CX + rx_t, "y": float(Y_BASE) + 10.5, "z": float(Z_BACK) + 0.4, "rx": 2.4, "ry": 2.2, "rz": 2.0},
					{"x": CX + rx_t * 1.15, "y": float(Y_BASE) + 3.2, "z": float(Z_BACK) - 1.4, "rx": 2.1, "ry": 1.9, "rz": 1.7},
					{"x": CX + rx_t * 1.22, "y": float(Y_BASE) - 1.2, "z": float(Z_BACK) - 2.6, "rx": 1.35, "ry": 1.3, "rz": 1.2},
				], hair_base, hair_hi, hair_sh, "hair_strand", 2.15, false, max_top_y)

		"low_side_braid":
			_paint_domed_hair_cap(cells, colors, channels, active, hair_base, hair_hi, hair_sh, {
				"crown_lift": 2.3, "width_pad": 2.15 * pad_scale, "front_cut_ly": 15.0,
				"has_part": true, "part_x": CX + 3.2, "nape_min_ly": 4, "side_min_ly": 8,
				"cover_ears": not pointed_ears, "max_top_y": max_top_y,
			})
			_paint_swept_fringe(cells, colors, channels, active, hair_base, hair_hi, hair_sh, -1.0, 1.05, max_top_y)
			_paint_lateral_temple_volume(cells, colors, channels, active, hair_base, hair_hi, hair_sh, 6.2, 0.95 * pad_scale, pointed_ears, max_top_y)
			# Thick woven braid draping over left shoulder
			for seg in range(7):
				var sy_b := float(Y_BASE) + 9.5 - float(seg) * 2.4
				var sx_b := CX - 7.8 - sin(float(seg) * 0.7) * 0.9
				var sz_b := float(Z_BACK) + 3.0 + float(seg) * 1.5
				var pcol := hair_base.lerp(hair_hi, 0.22) if (seg % 2 == 0) else hair_base.lerp(hair_sh, 0.16)
				_fill_superellipsoid(cells, colors, channels, active, sx_b, sy_b, sz_b, 2.0, 1.85, 2.0, 2.2, pcol, hair_hi, hair_sh, "hair_strand", false, max_top_y)
			_fill_superellipsoid(cells, colors, channels, active, CX - 8.2, float(Y_BASE) - 4.6, float(Z_BACK) + 11.8, 1.6, 1.0, 1.6, 2.3, ribbon_col, ribbon_hi, ribbon_col, "silk_trim", true, max_top_y)

		"double_buns":
			_paint_domed_hair_cap(cells, colors, channels, active, hair_base, hair_hi, hair_sh, {
				"crown_lift": 2.2, "width_pad": 2.05 * pad_scale, "front_cut_ly": 14.8,
				"has_part": true, "part_x": CX, "nape_min_ly": 6, "side_min_ly": 10, "max_top_y": max_top_y,
			})
			for sgn: float in [-1.0, 1.0]:
				_paint_hair_lock_spline(cells, colors, channels, active, [
					{"x": CX + sgn * 1.2, "y": float(Y_BASE) + 19.2, "z": float(Z_FACE) - 0.5, "rx": 2.1, "ry": 1.6, "rz": 1.6},
					{"x": CX + sgn * 4.2, "y": float(Y_BASE) + 16.2, "z": float(Z_FACE) + 0.5, "rx": 2.1, "ry": 1.4, "rz": 1.3},
				], hair_base, hair_hi, hair_sh, "hair_strand", 2.2, false, max_top_y, true)
			_paint_lateral_temple_volume(cells, colors, channels, active, hair_base, hair_hi, hair_sh, 6.2, 0.96 * pad_scale, pointed_ears, max_top_y)
			if not hat_clip:
				for sgn: float in [-1.0, 1.0]:
					_fill_superellipsoid(cells, colors, channels, active, CX + sgn * 7.4, float(Y_BASE) + 19.6, float(Z_BACK) + 6.4, 2.35, 1.0, 2.35, 2.1, ribbon_col, ribbon_hi, ribbon_col, "silk_trim", true, max_top_y)
					_fill_superellipsoid(cells, colors, channels, active, CX + sgn * 8.6, float(Y_BASE) + 22.3, float(Z_BACK) + 6.4, 3.35, 3.3, 3.3, 1.95, hair_base, hair_hi, hair_sh, "hair_strand", false, max_top_y)
					_paint_hair_lock_spline(cells, colors, channels, active, [
						{"x": CX + sgn * 9.8, "y": float(Y_BASE) + 19.2, "z": float(Z_BACK) + 5.2, "rx": 0.85, "ry": 0.85, "rz": 0.85},
						{"x": CX + sgn * 11.0, "y": float(Y_BASE) + 15.6, "z": float(Z_BACK) + 4.4, "rx": 0.8, "ry": 0.8, "rz": 0.75},
					], ribbon_col, ribbon_hi, ribbon_col, "silk_trim", 2.2, true, max_top_y)

		"undercut_quiff":
			_paint_domed_hair_cap(cells, colors, channels, active, hair_base, hair_hi, hair_sh, {
				"crown_lift": 2.6, "width_pad": 1.9 * pad_scale, "front_cut_ly": 15.8,
				"nape_min_ly": 10, "side_min_ly": 13, "max_top_y": max_top_y,
			})
			if not hat_clip:
				_paint_hair_lock_spline(cells, colors, channels, active, [
					{"x": CX - 1.2, "y": float(Y_BASE) + 21.0, "z": float(Z_BACK) + 5.4, "rx": 4.8, "ry": 2.2, "rz": 3.4},
					{"x": CX + 0.6, "y": float(Y_BASE) + 22.8, "z": float(Z_BACK) + 11.4, "rx": 5.2, "ry": 2.5, "rz": 3.4},
					{"x": CX + 1.8, "y": float(Y_BASE) + 21.4, "z": float(Z_FACE) + 1.2, "rx": 4.2, "ry": 2.1, "rz": 2.2},
					{"x": CX + 3.4, "y": float(Y_BASE) + 18.6, "z": float(Z_FACE) + 1.6, "rx": 2.6, "ry": 1.5, "rz": 1.5},
				], hair_base, hair_hi, hair_sh, "hair_strand", 2.2, false, max_top_y, true)
			# Clean temple fades (still proud enough for natural silhouette)
			for sgn: float in [-1.0, 1.0]:
				_paint_hair_lock_spline(cells, colors, channels, active, [
					{"x": CX + sgn * 8.2, "y": float(Y_BASE) + 16.0, "z": float(Z_BACK) + 9.2, "rx": 1.25 * pad_scale, "ry": 1.8, "rz": 2.2},
					{"x": CX + sgn * 7.8, "y": float(Y_BASE) + 12.2, "z": float(Z_BACK) + 9.8, "rx": 1.0 * pad_scale, "ry": 1.3, "rz": 1.4},
				], hair_sh.lerp(hair_base, 0.55), hair_hi, hair_sh, "hair_strand", 2.3, false, max_top_y, true)

		"curtain_wolf":
			_paint_domed_hair_cap(cells, colors, channels, active, hair_base, hair_hi, hair_sh, {
				"crown_lift": 2.6, "width_pad": 2.35 * pad_scale, "front_cut_ly": 15.0,
				"has_part": true, "part_x": CX, "nape_min_ly": 2, "side_min_ly": 6,
				"cover_ears": not pointed_ears, "max_top_y": max_top_y,
			})
			# Iconic center-parted curtain bangs + layered wolf sides & feathered nape
			for sgn: float in [-1.0, 1.0]:
				_paint_hair_lock_spline(cells, colors, channels, active, [
					{"x": CX + sgn * 1.1, "y": float(Y_BASE) + 20.0, "z": float(Z_FACE) - 0.6, "rx": 2.4, "ry": 1.8, "rz": 1.8},
					{"x": CX + sgn * 4.4, "y": float(Y_BASE) + 16.8, "z": float(Z_FACE) + 0.8, "rx": 2.4, "ry": 1.7, "rz": 1.6},
					{"x": CX + sgn * 7.6, "y": float(Y_BASE) + 12.4, "z": float(Z_FACE) + 0.2, "rx": 1.9, "ry": 1.8, "rz": 1.6},
					{"x": CX + sgn * 8.4, "y": float(Y_BASE) + 7.0, "z": float(Z_FACE) - 1.2, "rx": 1.6, "ry": 1.6, "rz": 1.5},
				], hair_base, hair_hi, hair_sh, "hair_strand", 2.2, false, max_top_y, true)
			_paint_lateral_temple_volume(cells, colors, channels, active, hair_base, hair_hi, hair_sh, 4.0, 1.12 * pad_scale, pointed_ears, max_top_y)
			for wx_c: float in [-4.4, 0.0, 4.4]:
				_paint_hair_lock_spline(cells, colors, channels, active, [
					{"x": CX + wx_c, "y": float(Y_BASE) + 11.2, "z": float(Z_BACK) + 0.3, "rx": 3.0, "ry": 2.4, "rz": 2.0},
					{"x": CX + wx_c * 1.12, "y": float(Y_BASE) + 4.0, "z": float(Z_BACK) - 1.2, "rx": 2.6, "ry": 2.0, "rz": 1.8},
					{"x": CX + wx_c * 1.20, "y": float(Y_BASE) - 1.6, "z": float(Z_BACK) - 2.2, "rx": 1.6, "ry": 1.4, "rz": 1.3},
				], hair_base, hair_hi, hair_sh, "hair_strand", 2.15, false, max_top_y)

		_:
			# Fallback safe lush domed crop
			_paint_domed_hair_cap(cells, colors, channels, active, hair_base, hair_hi, hair_sh, {
				"crown_lift": 2.4, "width_pad": 2.1 * pad_scale, "front_cut_ly": 15.2,
				"nape_min_ly": 5, "side_min_ly": 10, "max_top_y": max_top_y,
			})
			_paint_swept_fringe(cells, colors, channels, active, hair_base, hair_hi, hair_sh, 1.0, 1.04, max_top_y)
			_paint_lateral_temple_volume(cells, colors, channels, active, hair_base, hair_hi, hair_sh, 7.0, 1.0 * pad_scale, pointed_ears, max_top_y)

	_smooth_hair_nubs(cells, channels, active)
	return _bake_voxel_meshes(cells, colors, channels, active)


static func _build_v7_option3_beard_meshes(spec: Dictionary) -> Dictionary:
	var beard_id := str(spec["beard"])
	if beard_id == "none" or beard_id.is_empty():
		return {}
	var cells := PackedInt32Array()
	cells.resize(GRID_W * GRID_H * GRID_D)
	var colors := PackedColorArray()
	var channels := PackedStringArray()
	var active := PackedInt32Array()

	var hair_base := _shade_color(Color.from_string(str(spec["hair_hex"]), Color("#663c26")), 0.94)
	var hair_hi := Color.from_string(str(spec["hair_hi_hex"]), hair_base.lightened(0.22))
	var hair_sh := Color.from_string(str(spec["hair_sh_hex"]), hair_base.darkened(0.28))
	var skin := Color.from_string(str(spec["skin_hex"]), Color("#dfb18b"))
	var brass_col := Color("#dba948")
	var brass_hi := Color("#f4cf76")

	match beard_id:
		"light_stubble":
			var stub_col := skin.lerp(hair_base, 0.34)
			for ly in range(0, 5):
				var y := Y_BASE + ly
				for x in range(10, 24):
					var ax := absf((float(x) + 0.5) - CX)
					if ly == 3 and ax <= 2.3:
						continue
					var max_ax := 4.4 if ly == 0 else (5.8 if ly == 1 else 6.5)
					if ax <= max_ax:
						_vox_set(cells, colors, channels, active, x, y, Z_FACE + 1, stub_col, "hair_strand")
		"trimmed_goatee":
			_paint_hair_lock_spline(cells, colors, channels, active, [
				{"x": CX, "y": float(Y_BASE) + 1.8, "z": float(Z_FACE) + 0.4, "rx": 3.2, "ry": 1.5, "rz": 1.4},
				{"x": CX, "y": float(Y_BASE) - 0.6, "z": float(Z_FACE) + 0.2, "rx": 2.4, "ry": 1.3, "rz": 1.3},
			], hair_base, hair_hi, hair_sh, "hair_strand", 2.3)
			for x in range(14, 20):
				_vox_set(cells, colors, channels, active, x, Y_BASE + 4, Z_FACE + 1, _hair_strand_shade(hair_base, hair_hi, hair_sh, x, Y_BASE + 4, Z_FACE + 1), "hair_strand")
		"imperial_mustache":
			for sgn: float in [-1.0, 1.0]:
				_paint_hair_lock_spline(cells, colors, channels, active, [
					{"x": CX + sgn * 0.8, "y": float(Y_BASE) + 4.2, "z": float(Z_FACE) + 0.8, "rx": 1.3, "ry": 0.9, "rz": 1.0},
					{"x": CX + sgn * 3.8, "y": float(Y_BASE) + 4.0, "z": float(Z_FACE) + 0.9, "rx": 1.4, "ry": 0.95, "rz": 1.0},
					{"x": CX + sgn * 6.0, "y": float(Y_BASE) + 5.4, "z": float(Z_FACE) + 0.4, "rx": 0.95, "ry": 0.9, "rz": 0.9},
				], hair_base, hair_hi, hair_sh, "hair_strand", 2.2)
		_:
			# Full jaw wrap foundation for short_full, ranger_beard, dwarven_twin_braid, sage_long
			for ly in range(-1, 7):
				var y := Y_BASE + ly
				for z in range(Z_FACE - 5, Z_FACE + 2):
					for x in range(9, 25):
						var ax := absf((float(x) + 0.5) - CX)
						if z >= Z_FACE and ly == 3 and ax <= 2.3:
							continue
						var max_ly_at_ax := 6.0 if ax > 5.5 else (4.5 if ax > 3.5 else 4.2)
						if float(ly) > max_ly_at_ax:
							continue
						var max_ax := 3.2 if ly == -1 else (5.0 if ly == 0 else (6.3 if ly == 1 else (7.1 if ly == 2 else 7.7)))
						if ax > max_ax:
							continue
						var front_lim := float(Z_FACE) + (0.3 if ly <= 0 else (0.9 if ly <= 2 else 0.8))
						if float(z) > front_lim:
							continue
						if ly >= 1 and z < Z_FACE - 1 and ax < 5.6:
							continue
						if ly < 1 and z < Z_FACE - 3:
							continue
						if ly == 4 and z >= Z_FACE and ax <= 3.6:
							_vox_set(cells, colors, channels, active, x, y, z, _hair_strand_shade(hair_base, hair_hi, hair_sh, x, y, z), "hair_strand")
							continue
						if ly <= 3 or ax >= 5.5:
							_vox_set(cells, colors, channels, active, x, y, z, _hair_strand_shade(hair_base, hair_hi, hair_sh, x, y, z), "hair_strand")

			if beard_id == "ranger_beard":
				_paint_hair_lock_spline(cells, colors, channels, active, [
					{"x": CX, "y": float(Y_BASE) + 0.4, "z": float(Z_FACE) - 0.5, "rx": 4.2, "ry": 1.6, "rz": 2.0},
					{"x": CX, "y": float(Y_BASE) - 2.0, "z": float(Z_FACE) - 0.2, "rx": 2.9, "ry": 1.5, "rz": 1.6},
					{"x": CX, "y": float(Y_BASE) - 3.6, "z": float(Z_FACE), "rx": 1.5, "ry": 1.2, "rz": 1.2},
				], hair_base, hair_hi, hair_sh, "hair_strand", 2.25)
			elif beard_id == "dwarven_twin_braid":
				for sgn: float in [-1.0, 1.0]:
					_paint_hair_lock_spline(cells, colors, channels, active, [
						{"x": CX + sgn * 3.0, "y": float(Y_BASE) + 0.2, "z": float(Z_FACE) - 0.2, "rx": 2.1, "ry": 1.6, "rz": 1.8},
						{"x": CX + sgn * 3.2, "y": float(Y_BASE) - 3.6, "z": float(Z_FACE) + 0.2, "rx": 1.8, "ry": 1.6, "rz": 1.6},
						{"x": CX + sgn * 3.0, "y": float(Y_BASE) - 6.4, "z": float(Z_FACE) + 0.3, "rx": 1.3, "ry": 1.3, "rz": 1.25},
					], hair_base, hair_hi, hair_sh, "hair_strand", 2.25)
					_fill_superellipsoid(cells, colors, channels, active, CX + sgn * 3.1, float(Y_BASE) - 4.4, float(Z_FACE) + 0.2, 1.8, 0.95, 1.75, 2.3, brass_hi, brass_hi, brass_col, "brass_metal", true)
			elif beard_id == "sage_long":
				_paint_hair_lock_spline(cells, colors, channels, active, [
					{"x": CX, "y": float(Y_BASE) + 0.2, "z": float(Z_FACE) - 0.5, "rx": 4.4, "ry": 1.8, "rz": 2.0},
					{"x": CX, "y": float(Y_BASE) - 3.0, "z": float(Z_FACE) - 0.1, "rx": 3.4, "ry": 1.8, "rz": 1.7},
					{"x": CX, "y": float(Y_BASE) - 6.2, "z": float(Z_FACE) + 0.2, "rx": 2.0, "ry": 1.5, "rz": 1.35},
				], hair_base, hair_hi, hair_sh, "hair_strand", 2.2)

	_smooth_hair_nubs(cells, channels, active)
	return _bake_voxel_meshes(cells, colors, channels, active)


static func _bake_voxel_meshes(cells: PackedInt32Array, colors: PackedColorArray, channels: PackedStringArray, active: PackedInt32Array) -> Dictionary:
	var builders := {}
	var s := OPTION3_VOXEL_SIZE_M
	var ox := 17.0
	var oy := 8.0
	var oz := 18.0
	var dirs := [
		[1, 0, 0, Vector3(1, 0, 0), 0.90, [Vector3(1, 0, 1), Vector3(1, 0, 0), Vector3(1, 1, 0), Vector3(1, 1, 1)]],
		[-1, 0, 0, Vector3(-1, 0, 0), 0.84, [Vector3(0, 0, 0), Vector3(0, 0, 1), Vector3(0, 1, 1), Vector3(0, 1, 0)]],
		[0, 1, 0, Vector3(0, 1, 0), 1.00, [Vector3(0, 1, 1), Vector3(1, 1, 1), Vector3(1, 1, 0), Vector3(0, 1, 0)]],
		[0, -1, 0, Vector3(0, -1, 0), 0.74, [Vector3(0, 0, 0), Vector3(1, 0, 0), Vector3(1, 0, 1), Vector3(0, 0, 1)]],
		[0, 0, 1, Vector3(0, 0, 1), 0.96, [Vector3(0, 0, 1), Vector3(1, 0, 1), Vector3(1, 1, 1), Vector3(0, 1, 1)]],
		[0, 0, -1, Vector3(0, 0, -1), 0.80, [Vector3(1, 0, 0), Vector3(0, 0, 0), Vector3(0, 1, 0), Vector3(1, 1, 0)]],
	]

	for i: int in active:
		var slot := cells[i]
		if slot == 0:
			continue
		var z := i / (GRID_W * GRID_H)
		var rem := i % (GRID_W * GRID_H)
		var y := rem / GRID_W
		var x := rem % GRID_W
		var col := colors[slot - 1]
		var ch := channels[slot - 1]
		if not builders.has(ch):
			builders[ch] = {"v": PackedVector3Array(), "n": PackedVector3Array(), "c": PackedColorArray()}
		var b: Dictionary = builders[ch]
		var verts: PackedVector3Array = b["v"]
		var norms: PackedVector3Array = b["n"]
		var cols: PackedColorArray = b["c"]
		var base_p := Vector3((float(x) - ox) * s, (float(y) - oy) * s, (float(z) - oz) * s)

		for d: Array in dirs:
			var nx := x + int(d[0])
			var ny := y + int(d[1])
			var nz := z + int(d[2])
			var occ := false
			if nx >= 0 and nx < GRID_W and ny >= 0 and ny < GRID_H and nz >= 0 and nz < GRID_D:
				occ = cells[_idx(nx, ny, nz)] != 0
			if occ:
				continue
			var nrm: Vector3 = d[3]
			var shade: float = float(d[4])
			var fc := Color(col.r * shade, col.g * shade, col.b * shade, 1.0)
			var q: Array = d[5]
			var p0: Vector3 = base_p + (q[0] as Vector3) * s
			var p1: Vector3 = base_p + (q[1] as Vector3) * s
			var p2: Vector3 = base_p + (q[2] as Vector3) * s
			var p3: Vector3 = base_p + (q[3] as Vector3) * s
			verts.append(p0); verts.append(p1); verts.append(p2)
			verts.append(p0); verts.append(p2); verts.append(p3)
			for _k in range(6):
				norms.append(nrm)
				cols.append(fc)
		b["v"] = verts
		b["n"] = norms
		b["c"] = cols

	var out := {}
	for ch_key: String in builders:
		var b: Dictionary = builders[ch_key]
		var verts: PackedVector3Array = b["v"]
		if verts.is_empty():
			continue
		var arr := []
		arr.resize(Mesh.ARRAY_MAX)
		arr[Mesh.ARRAY_VERTEX] = verts
		arr[Mesh.ARRAY_NORMAL] = b["n"]
		arr[Mesh.ARRAY_COLOR] = b["c"]
		var mesh := ArrayMesh.new()
		mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
		out[ch_key] = mesh
	return out


func _prepare_v7_option3(recipe: Dictionary) -> Dictionary:
	var spec := resolve_option3_spec(recipe)
	var face_sig := "v7o3::%s::%s::%s::%s::%s::%s::%d::%s::%s::%s::%s::%d" % [
		spec["face_shape"], spec["eyebrow"], spec["eye_shape"], spec["nose"],
		spec["mouth"], spec["expression"], int(spec["blink_stage"]),
		spec["skin_hex"], spec["hair_hex"], spec["iris_hex"], spec["lip_hex"],
		1 if bool(spec["pointed_ears"]) else 0,
	]
	var face_meshes: Dictionary = _meshes.get(face_sig, {})
	if face_meshes.is_empty():
		face_meshes = _build_v7_option3_face_meshes(spec)
		if _meshes.size() >= MAX_MESH_CACHE:
			_meshes.erase(_meshes.keys()[0])
		_meshes[face_sig] = face_meshes

	var parts := {"face": face_meshes}
	var keys := {
		"face": face_sig,
		"brow": "",
		"beard": "",
		"ears": "",
		"eye_patch": "",
		"nose_patch": "",
		"mouth_patch": "",
		"mark_patch": "",
		"face_accessory": "",
		"species_crest": "",
	}

	var hair_id := str(spec["hairstyle"])
	if hair_id != "clean_shaved":
		for variant: String in VARIANTS:
			var h_sig := "v7o3_hair::%s::%s::%s::%d" % [hair_id, variant, spec["hair_hex"], 1 if bool(spec["pointed_ears"]) else 0]
			var h_meshes: Dictionary = _meshes.get(h_sig, {})
			if h_meshes.is_empty():
				h_meshes = _build_v7_option3_hair_meshes(spec, variant)
				if _meshes.size() >= MAX_MESH_CACHE:
					_meshes.erase(_meshes.keys()[0])
				_meshes[h_sig] = h_meshes
			if not h_meshes.is_empty():
				parts[variant] = h_meshes
				keys[variant] = h_sig

	var beard_id := str(spec["beard"])
	if beard_id != "none" and not beard_id.is_empty():
		var b_sig := "v7o3_beard::%s::%s::%s" % [beard_id, spec["hair_hex"], spec["skin_hex"]]
		var b_meshes: Dictionary = _meshes.get(b_sig, {})
		if b_meshes.is_empty():
			b_meshes = _build_v7_option3_beard_meshes(spec)
			if _meshes.size() >= MAX_MESH_CACHE:
				_meshes.erase(_meshes.keys()[0])
			_meshes[b_sig] = b_meshes
		if not b_meshes.is_empty():
			parts["beard"] = b_meshes
			keys["beard"] = b_sig

	return {
		"ok": true,
		"face_style": V7_OPTION3_STYLE,
		"face": str(spec["face_shape"]),
		"hair": "" if hair_id == "clean_shaved" else hair_id,
		"mark": _clean_optional_id(recipe.get("tattooScarId", null)),
		"eye_shape": str(spec["eye_shape"]),
		"nose_style": str(spec["nose"]),
		"mouth_style": str(spec["mouth"]),
		"face_accessory": _clean_optional_id(recipe.get("faceAccessoryId", null)),
		"expression": str(spec["expression"]),
		"blink_stage": int(spec["blink_stage"]),
		"orbital_socket_depth_vox": 1,
		"uses_sphere_mesh": false,
		"face_y_offset_v": 0,
		"parts": parts,
		"keys": keys,
	}


func prepare(recipe: Dictionary) -> Dictionary:
	var face_style := _normalize_face_style(recipe.get("faceStyle", DEFAULT_FACE_STYLE))
	if face_style == V7_OPTION3_STYLE:
		return _prepare_v7_option3(recipe)
	if hero_source().is_empty():
		return {"ok": false, "error": "missing_studio_parts"}
	var race_id := str(recipe.get("raceId", ""))
	var face := str(recipe.get("facePresetId", "steppe_heroic_01"))
	var pupil := str(recipe.get("eyePupilStyle", "round"))
	var eye_shape := _clean_optional_id(recipe.get("eyeShapeId", DEFAULT_EYE_SHAPE))
	if eye_shape.is_empty():
		eye_shape = DEFAULT_EYE_SHAPE
	var nose_style := _clean_optional_id(recipe.get("noseStyleId", DEFAULT_NOSE_STYLE))
	if nose_style.is_empty():
		nose_style = DEFAULT_NOSE_STYLE
	var mouth_style := _clean_optional_id(recipe.get("mouthStyleId", DEFAULT_MOUTH_STYLE))
	if mouth_style.is_empty():
		mouth_style = DEFAULT_MOUTH_STYLE
	var mark := _clean_optional_id(recipe.get("tattooScarId", null))
	var hair := _clean_optional_id(recipe.get("hairstyleId", "short_crop_01"))
	var beard := _clean_optional_id(recipe.get("beardId", null))
	var ears := _clean_optional_id(recipe.get("earHornAttachmentId", null))
	var face_acc := _clean_optional_id(recipe.get("faceAccessoryId", null))

	var is_planar := face_style == "planar_noir"
	var is_planar_dragon := is_planar and race_id == DRAGONBORN_RACE
	var is_planar_myconid := is_planar and race_id == MYCONID_RACE
	var is_planar_tiefling := is_planar and race_id == TIEFLING_RACE
	var is_planar_bladekin := is_planar and race_id == BLADEKIN_RACE
	var is_planar_aasimar := is_planar and race_id == AASIMAR_RACE

	var face_key := face
	var mark_key := "" if (is_planar_dragon or is_planar_myconid or mark.is_empty()) else (face + "/" + mark)
	var use_default_eye_shape := eye_shape == DEFAULT_EYE_SHAPE
	var eye_id := (face + "/eyes/" + pupil) if use_default_eye_shape else ("eye_shape/" + eye_shape + "/" + pupil)
	var brow_key := str(recipe.get("eyebrowId", "straight_02"))
	var ears_key := ears
	var species_crest_key := ""

	if is_planar_dragon:
		face_key = "species/dragonborn_head"
		eye_id = "species/dragonborn_head/eyes/" + pupil
		use_default_eye_shape = true
		brow_key = ""
		hair = ""
	elif is_planar_myconid:
		face_key = "species/myconid_head"
		eye_id = "species/myconid_head/eyes/" + pupil
		use_default_eye_shape = true
		if ears == "myconid_spore_cap_01" or ears.is_empty():
			ears_key = "species/myconid_cap"
	elif is_planar_tiefling and ears == "tiefling_swept_horns_01":
		ears_key = "species/tiefling_horns_ears"
	elif is_planar_bladekin:
		species_crest_key = "species/bladekin_crest"
	elif is_planar_aasimar:
		species_crest_key = "species/aasimar_halo"

	var keys := {
		"face": face_key,
		"brow": brow_key,
		"beard": beard,
		"ears": ears_key,
		"eye_patch": "" if use_default_eye_shape else eye_id,
		"nose_patch": "" if (is_planar_dragon or is_planar_myconid or nose_style == DEFAULT_NOSE_STYLE) else ("nose/" + nose_style),
		"mouth_patch": "" if (is_planar_dragon or mouth_style == DEFAULT_MOUTH_STYLE) else ("mouth/" + mouth_style),
		"mark_patch": mark_key,
		"face_accessory": face_acc,
		"species_crest": species_crest_key,
	}
	if not hair.is_empty():
		for variant: String in VARIANTS:
			keys[variant] = hair + "/" + variant

	var parts := {}
	for slot: String in keys:
		var key := str(keys[slot])
		if key.is_empty():
			continue
		if slot == "eye_patch":
			continue
		parts[slot] = _geometry(key, face_style)
		if parts[slot].is_empty():
			return {"ok": false, "error": "missing_studio_part", "key": key, "face_style": face_style}

	var eyes := _geometry(eye_id, face_style)
	if eyes.is_empty():
		return {"ok": false, "error": "missing_studio_eye", "key": eye_id, "face_style": face_style}
	if use_default_eye_shape:
		parts.face = parts.face.duplicate()
		parts.face.merge(eyes)
		keys.face += "/" + eye_id
	else:
		parts["eye_patch"] = eyes

	for slot_k: String in keys:
		if not str(keys[slot_k]).is_empty():
			keys[slot_k] = face_style + "::" + str(keys[slot_k])

	return {
		"ok": true,
		"face_style": face_style,
		"face": face,
		"hair": hair,
		"mark": mark,
		"eye_shape": eye_shape,
		"nose_style": nose_style,
		"mouth_style": mouth_style,
		"face_accessory": face_acc,
		"face_y_offset_v": face_y_offset_v(face, face_style),
		"parts": parts,
		"keys": keys,
	}


func apply_to(rig: AvatarRig, recipe: Dictionary, prepared: Dictionary, chin_y := 1.565) -> Dictionary:
	var face_style: String = str(prepared.get("face_style", DEFAULT_FACE_STYLE))
	var is_opt3 := face_style == V7_OPTION3_STYLE
	var face: String = prepared.face
	var hair: String = prepared.hair
	var mark: String = prepared.mark
	var eye_shape: String = str(prepared.get("eye_shape", DEFAULT_EYE_SHAPE))
	var nose_style: String = str(prepared.get("nose_style", DEFAULT_NOSE_STYLE))
	var mouth_style: String = str(prepared.get("mouth_style", DEFAULT_MOUTH_STYLE))
	var face_acc: String = str(prepared.get("face_accessory", ""))
	var y_offset_m: float = float(prepared.get("face_y_offset_v", 0)) * 0.01 * 0.91
	var parts: Dictionary = prepared.parts
	var keys: Dictionary = prepared["keys"]
	var skin := Color.from_string(recipe.get("skinToneHex", ""), Color("#ce9d77"))
	var locks := Color.from_string(recipe.get("hairColorHex", ""), Color("#563c30"))
	var iris := Color.from_string(recipe.get("eyeIrisHex", ""), Color("#819ea7"))
	var brow := Color.from_string(recipe.get("eyebrowColorHex", ""), locks)
	var beard := Color.from_string(recipe.get("beardColorHex", ""), locks)
	rig.set_palette_overrides({"skin_living": skin, "hair": locks, "eye_iris": iris, "brow": brow, "beard": beard}, false)
	var palette := {"skin_living": skin, "eyelid_skin": skin, "eye_iris": iris, "fur": locks}

	if hair.is_empty():
		rig.detach_modular_part("hair", true)
	else:
		var variants := {}
		var previous_hair := rig.get_modular_part("hair")
		if rig.get_saved_hairstyle_id() != hair or not previous_hair or not previous_hair.has_node("hair_default"):
			for variant: String in VARIANTS:
				var root := Node3D.new()
				root.name = variant.replace(".", "_")
				variants[variant] = root
			var prior := rig.get_hair_coexistence_state()
			rig.register_hair_variants(hair, variants)
			rig.apply_hair_coexistence(prior.render_variant, prior.active_headwear_item_id, prior.hidden_regions)

	var chin := Vector3(0, chin_y, 0)
	for slot: String in keys:
		if not parts.has(slot):
			rig.detach_modular_part(slot, true)
			continue
		var node: Node3D
		if slot in VARIANTS:
			var hair_root := rig.get_modular_part("hair")
			if not hair_root:
				continue
			node = hair_root.get_node(slot.replace(".", "_"))
		else:
			node = rig.get_modular_part(slot)
			if not node:
				node = Node3D.new()
				node.name = "Studio_" + slot
				rig.attach_modular_part(slot, node, "jaw" if slot == "beard" else "head")
		node.set_meta("preserve_authored_materials", true)
		var anchor := node.get_parent() as BoneAttachment3D
		var parent_offset := Vector3.ZERO
		if slot in VARIANTS:
			anchor = node.get_parent().get_parent() as BoneAttachment3D
			parent_offset = node.get_parent().position
		var bone_index := rig.skeleton.find_bone(anchor.bone_name)
		var pos := chin - rig.skeleton.get_bone_global_rest(bone_index).origin - parent_offset
		if slot in Y_OFFSET_SLOTS:
			pos.y += y_offset_m
		node.position = pos
		node.scale.y = 1.0 if is_opt3 else 0.91
		if node.get_meta("part_id", "") != keys[slot]:
			for child in node.get_children():
				child.free()
			node.set_meta("part_id", keys[slot])
			for channel: String in parts[slot]:
				var segment := MeshInstance3D.new()
				segment.name = channel
				segment.mesh = parts[slot][channel]
				segment.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
				segment.material_override = _material_for_channel(channel)
				node.add_child(segment)
		for segment: MeshInstance3D in node.get_children():
			var mat := segment.material_override as StandardMaterial3D
			if is_opt3:
				# Option-3 procedural meshes carry exact calibrated sRGB vertex colors per voxel
				mat.albedo_color = Color.WHITE
			else:
				var ch := str(segment.name)
				var color: Color = palette.get(ch, Color.WHITE)
				if slot == "brow":
					color = brow
				if slot == "beard" and ch == "fur":
					color = beard
				mat.albedo_color = color
	return {
		"ok": true,
		"face_style": face_style,
		"face": face,
		"hair": hair,
		"mark": mark,
		"eye_shape": eye_shape,
		"nose_style": nose_style,
		"mouth_style": mouth_style,
		"face_accessory": face_acc,
		"expression": str(prepared.get("expression", "neutral")),
		"blink_stage": int(prepared.get("blink_stage", 0)),
		"orbital_socket_depth_vox": int(prepared.get("orbital_socket_depth_vox", 1)),
		"uses_sphere_mesh": false,
		"parts": parts.keys(),
	}

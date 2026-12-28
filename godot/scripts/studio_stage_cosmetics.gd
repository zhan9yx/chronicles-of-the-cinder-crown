extends RefCounted

## Reusable on a live rig with a modular, exposed neck. A caller with a
## pre-composited head must remove its own head segment first.
const FacialChannelsScript := preload("res://scripts/facial_channels.gd")
const PARTS := "res://data/studio_parts_v1.json"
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

# Canonical Prototype v7 + Option 3 (1.25 cm, 16x20 skull, 4x3 recessed Option-B eyes) catalogs
const OPTION3_FACE_SHAPES := {
	"oval_balanced": "匀称鹅蛋",
	"angular_heroic": "俊朗棱角",
	"soft_round": "圆润柔和",
	"noble_slender": "修长贵气",
	"square_sturdy": "方正硬朗",
	"heart_delicate": "清秀心形",
	"elven_tapered": "精灵尖颌",
	"broad_jaw": "宽颌威武",
}

const OPTION3_HAIRSTYLES := {
	"short_crop": "利落短发",
	"tousled_bangs": "蓬松刘海",
	"slick_back": "背头束发",
	"side_swept": "侧分流海",
	"high_ponytail": "高马尾",
	"twin_tails": "双马尾",
	"braided_crown": "编发花冠",
	"long_straight": "长直垂发",
	"wavy_shoulder": "齐肩波浪",
	"bob_cut": "齐耳短发",
	"raider_mohawk": "掠袭战冠",
	"wild_mane": "狂野长鬃",
	"elven_cascades": "林间长瀑",
	"dwarven_double_braid": "双股战辫",
	"samurai_topknot": "武士发髻",
	"half_up_ribbon": "缎带半扎",
	"textured_coils": "蓬松卷辫",
	"noble_curls": "贵族卷发",
	"ranger_shag": "游侠碎发",
	"clean_shaved": "光洁寸头",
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
	"balanced_arch": "自然弯眉",
	"heroic_straight": "英气剑眉",
	"thick_bold": "浓密粗眉",
	"gentle_soft": "柔和柳眉",
	"sharp_angled": "凌厉挑眉",
	"slender_high": "纤细高眉",
	"bushy_rugged": "豪迈丛眉",
	"knitted_stern": "威严沉眉",
	"expressive_curved": "灵动弧眉",
	"feathered_elven": "精灵羽眉",
}

const OPTION3_EYE_SHAPES := {
	"heroic_almond": "英气杏眼",
	"gentle_round": "温润圆眼",
	"sharp_fox": "魅影狐眼",
	"stoic_narrow": "沉静细目",
	"bright_wide": "明澈大眼",
	"noble_elven": "精灵长目",
	"fierce_slit": "锐利竖瞳",
	"warm_droop": "温柔垂眼",
	"arcane_luminous": "奥术辉瞳",
	"draconic_gold": "龙裔金瞳",
}

const OPTION3_NOSES := {
	"balanced_straight": "匀称直鼻",
	"small_button": "小巧秀鼻",
	"noble_aquiline": "高挺鹰鼻",
	"broad_sturdy": "宽厚方鼻",
	"upturned_petite": "微翘俏鼻",
	"long_slender": "修长细鼻",
	"rugged_bridge": "历战鼻梁",
	"flat_soft": "柔和扁鼻",
}

const OPTION3_MOUTHS := {
	"neutral_natural": "自然平唇",
	"gentle_smile": "浅笑柔唇",
	"confident_smirk": "自信轻勾",
	"full_soft": "饱满软唇",
	"firm_stoic": "刚毅抿唇",
	"petite_rose": "小巧樱唇",
	"wide_warm": "开朗阔唇",
	"tusked_fierce": "獠牙悍唇",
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
	"arched_refined_01": "balanced_arch", "straight_02": "heroic_straight",
	"thick_veteran_03": "thick_bold", "soft_slender_05": "gentle_soft",
	"stern_angled_04": "sharp_angled", "bushy_sage_06": "bushy_rugged",
	"scar_split_07": "knitted_stern", "sharp_elven_08": "feathered_elven",
}

const LEGACY_TO_OPT3_EYE := {
	"almond_neutral_01": "heroic_almond", "phoenix_upturned_02": "sharp_fox",
	"deep_hooded_03": "stoic_narrow", "wide_bright_04": "bright_wide",
	"narrow_hawk_05": "fierce_slit", "soft_droop_06": "warm_droop",
}

const LEGACY_TO_OPT3_NOSE := {
	"straight_classic_01": "balanced_straight", "aquiline_bridge_02": "noble_aquiline",
	"broad_hearth_03": "broad_sturdy", "upturned_button_04": "small_button",
	"long_refined_05": "long_slender", "veteran_ridge_06": "rugged_bridge",
}

const LEGACY_TO_OPT3_MOUTH := {
	"balanced_neutral_01": "neutral_natural", "full_warm_02": "full_soft",
	"firm_stoic_03": "firm_stoic", "slight_smirk_04": "confident_smirk",
	"fanged_orcish_05": "tusked_fierce", "delicate_bow_06": "petite_rose",
}

const GRID_W := 26
const GRID_H := 30
const GRID_D := 28

static var _catalog := {}
static var _style_parts := {}
static var _hero := {}
static var _face_offsets := {}
static var _style_face_offsets := {}
var _meshes := {}


static func _ensure_loaded() -> bool:
	if _catalog.is_empty():
		var data: Variant = JSON.parse_string(FileAccess.get_file_as_string(PARTS))
		if not data is Dictionary or int(data.get("version", 0)) != 1:
			return false
		_catalog = data.get("parts", {})
		_style_parts = data.get("styleParts", {})
		_hero = data.get("hero", {})
		_face_offsets = data.get("faceOffsets", {})
		_style_face_offsets = data.get("styleFaceOffsets", {})
	return not _catalog.is_empty()


static func hero_source() -> Dictionary:
	if not _ensure_loaded():
		return {}
	return _hero


static func part_keys() -> Array:
	if not _ensure_loaded():
		return []
	return _catalog.keys()


static func supported_face_styles() -> Array:
	return SUPPORTED_FACE_STYLES.duplicate()


static func all_face_styles() -> Array:
	return ALL_FACE_STYLES.duplicate()


static func is_v7_option3(raw: Variant) -> bool:
	return raw != null and str(raw).strip_edges().to_lower() == V7_OPTION3_STYLE


static func style_part_keys(face_style: String) -> Array:
	if not _ensure_loaded():
		return []
	var style := _normalize_face_style(face_style)
	if style == DEFAULT_FACE_STYLE:
		return _catalog.keys()
	var bucket: Variant = _style_parts.get(style, {})
	return (bucket as Dictionary).keys() if bucket is Dictionary else []


static func _normalize_face_style(raw: Variant) -> String:
	if raw == null:
		return DEFAULT_FACE_STYLE
	var clean := str(raw).strip_edges().to_lower()
	if clean == V7_OPTION3_STYLE:
		return V7_OPTION3_STYLE
	return clean if clean in SUPPORTED_FACE_STYLES else DEFAULT_FACE_STYLE


static func face_y_offset_v(face_id: String, face_style: String = DEFAULT_FACE_STYLE) -> int:
	if not _ensure_loaded():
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
	var brow_raw := str(bundle.get("eyebrowId", recipe.get("eyebrowId", "balanced_arch")))
	var brow_id := brow_raw if OPTION3_EYEBROWS.has(brow_raw) else str(LEGACY_TO_OPT3_BROW.get(brow_raw, "balanced_arch"))
	var eye_raw := str(bundle.get("eyeShapeId", recipe.get("eyeShapeId", "heroic_almond")))
	var eye_id := eye_raw if OPTION3_EYE_SHAPES.has(eye_raw) else str(LEGACY_TO_OPT3_EYE.get(eye_raw, "heroic_almond"))
	var nose_raw := str(bundle.get("noseStyleId", recipe.get("noseStyleId", "balanced_straight")))
	var nose_id := nose_raw if OPTION3_NOSES.has(nose_raw) else str(LEGACY_TO_OPT3_NOSE.get(nose_raw, "balanced_straight"))
	var mouth_raw := str(bundle.get("mouthStyleId", recipe.get("mouthStyleId", "neutral_natural")))
	var mouth_id := mouth_raw if OPTION3_MOUTHS.has(mouth_raw) else str(LEGACY_TO_OPT3_MOUTH.get(mouth_raw, "neutral_natural"))
	var expr_id := FacialChannelsScript.normalize_option3_expression(str(bundle.get("expressionId", recipe.get("expressionId", "neutral"))))
	var blink_stage := clampi(int(bundle.get("blinkStage", recipe.get("blinkStage", 0))), 0, 3)

	var skin_hex := str(recipe.get("skinToneHex", "#dfb18b"))
	var hair_pal := find_option3_hair_color(str(bundle.get("hairColorId", recipe.get("hairColorHex", "chestnut_warm"))))
	var hair_hex := str(recipe.get("hairColorHex", hair_pal["base"]))
	var iris_pal := find_option3_iris_color(str(bundle.get("irisColorId", recipe.get("eyeIrisHex", "sapphire_blue"))))
	var iris_hex := str(recipe.get("eyeIrisHex", iris_pal["iris"]))
	var lip_pal := find_option3_lip_color(str(bundle.get("lipColorId", recipe.get("lipPaletteId", recipe.get("lipColorHex", "natural_warm")))))
	var lip_hex := str(bundle.get("lipColorHex", recipe.get("lipColorHex", lip_pal["lip"])))
	var ear_raw := _clean_optional_id(recipe.get("earHornAttachmentId", null))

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
		"pointed_ears": ear_raw.contains("elf"),
	}


func _catalog_entry(key: String, face_style: String) -> Dictionary:
	if face_style != DEFAULT_FACE_STYLE and _style_parts.has(face_style):
		var bucket: Dictionary = _style_parts.get(face_style, {})
		if bucket.has(key):
			return bucket.get(key, {})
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


static func _hair_strand_shade(base: Color, hi: Color, sh: Color, x: int, y: int, z: int) -> Color:
	# Smooth vertical hair-strand ribbon shading (ZERO polka-dot / checkerboard noise)
	var strand := ((x * 3 + z * 5) % 4)
	var c := base
	if strand == 0:
		c = base.lerp(hi, 0.36)
	elif strand == 3:
		c = base.lerp(sh, 0.34)
	if y >= 21:
		c = c.lerp(hi, 0.28)
	elif y <= 10:
		c = c.lerp(sh, 0.24)
	return c


static func _build_v7_option3_face_meshes(spec: Dictionary) -> Dictionary:
	var cells := PackedInt32Array()
	cells.resize(GRID_W * GRID_H * GRID_D)
	var colors := PackedColorArray()
	var channels := PackedStringArray()
	var active := PackedInt32Array()

	var skin := Color.from_string(str(spec["skin_hex"]), Color("#dfb18b"))
	var skin_hi := skin.lightened(0.08)
	var skin_sh := skin.darkened(0.11)
	var skin_deep := skin.darkened(0.20)
	var blush_col := Color("#df8684")
	var hair_base := Color.from_string(str(spec["hair_hex"]), Color("#663c26"))
	var hair_hi := Color.from_string(str(spec["hair_hi_hex"]), hair_base.lightened(0.22))
	var hair_sh := Color.from_string(str(spec["hair_sh_hex"]), hair_base.darkened(0.28))
	var iris_col := Color.from_string(str(spec["iris_hex"]), Color("#3882c6"))
	var iris_deep := Color.from_string(str(spec["iris_deep_hex"]), iris_col.darkened(0.35))
	var iris_bright := Color.from_string(str(spec["iris_bright_hex"]), iris_col.lightened(0.32))
	var lip_col := Color.from_string(str(spec["lip_hex"]), Color("#c9886a"))
	var lip_shade := Color.from_string(str(spec["lip_shade_hex"]), lip_col.darkened(0.22))

	var face_shape := str(spec["face_shape"])
	var brow_id := str(spec["eyebrow"])
	var eye_id := str(spec["eye_shape"])
	var nose_id := str(spec["nose"])
	var mouth_id := str(spec["mouth"])
	var expr := FacialChannelsScript.sample_option3_expression(str(spec["expression"]), 0.0, float(spec["blink_stage"]) / 3.0)

	# 1. Canonical Option-3 16x20x17 skull (x: 5..20, y: 4..23, z: 5..21) shaped by face_shape
	var chin_taper := 1.0
	var jaw_expand := 0.0
	var cheek_round := 0.0
	match face_shape:
		"angular_heroic":
			chin_taper = 1.15
		"soft_round":
			chin_taper = 0.72
			cheek_round = 0.6
		"noble_slender":
			chin_taper = 1.25
			jaw_expand = -0.6
		"square_sturdy":
			chin_taper = 0.55
			jaw_expand = 0.45
		"heart_delicate":
			chin_taper = 1.38
			cheek_round = 0.35
		"elven_tapered":
			chin_taper = 1.48
			jaw_expand = -0.5
		"broad_jaw":
			chin_taper = 0.45
			jaw_expand = 0.85

	for y in range(4, 24):
		for z in range(5, 22):
			for x in range(5, 21):
				var dx := absf(float(x) - 12.5)
				var dz := float(z) - 13.0
				var max_x := 7.6 + jaw_expand * (1.0 if y < 13 else 0.0)
				if y <= 8:
					max_x -= float(9 - y) * 0.85 * chin_taper
				elif y <= 12:
					max_x += cheek_round * 0.6
				if y >= 21:
					max_x -= float(y - 20) * 1.1
				var max_z_front := 8.1
				if y <= 6:
					max_z_front -= float(7 - y) * 0.7
				if y >= 22:
					max_z_front -= float(y - 21) * 1.2
				var max_z_back := 8.0
				if y <= 7:
					max_z_back -= float(8 - y) * 0.8
				if y >= 21:
					max_z_back -= float(y - 20) * 1.2
				if dx <= max_x and dz <= max_z_front and dz >= -max_z_back:
					# Corner bevels for clean rounded 16x20 voxel head silhouette
					var corner := (dx / maxf(max_x, 1.0)) * (dx / maxf(max_x, 1.0)) + (dz / 8.5) * (dz / 8.5)
					if corner <= 1.26 or (dz > 3.5 and dx <= max_x - 0.5 and y >= 7 and y <= 20):
						var tone := skin
						if y <= 6:
							tone = skin_sh
						elif y >= 18 and z >= 19:
							tone = skin_hi
						elif dx >= max_x - 1.1:
							tone = skin_sh
						_vox_set(cells, colors, channels, active, x, y, z, tone, "skin_living")

	# Neck stub (seamless collar connection)
	for y in range(1, 4):
		for z in range(10, 16):
			for x in range(10, 16):
				if absf(float(x) - 12.5) + absf(float(z) - 12.5) <= 4.3:
					_vox_set(cells, colors, channels, active, x, y, z, skin_sh, "skin_living")

	# Ears (human or pointed elven)
	var ear_len := 3 if bool(spec["pointed_ears"]) else 1
	for side: int in [-1, 1]:
		var ex := 4 if side < 0 else 21
		for ey in range(12, 16):
			_vox_set(cells, colors, channels, active, ex, ey, 12, skin_sh, "skin_living")
			_vox_set(cells, colors, channels, active, ex, ey, 13, skin, "skin_living")
		if ear_len > 1:
			for step in range(1, ear_len):
				_vox_set(cells, colors, channels, active, ex + side * step, 14 + step, 12 - step / 2, skin_hi, "skin_living")

	# Cheek blush (driven by live expression cheek_blush intensity!)
	var blush_amt := float(expr["cheek_blush"])
	if blush_amt > 0.02:
		var cheek_c := skin.lerp(blush_col, clampf(blush_amt, 0.0, 0.55))
		for bx: int in [7, 8, 17, 18]:
			_vox_set(cells, colors, channels, active, bx, 10, 21, cheek_c, "skin_living")
			if blush_amt >= 0.25:
				_vox_set(cells, colors, channels, active, bx, 11, 21, skin.lerp(blush_col, blush_amt * 0.65), "skin_living")

	# 2. Recessed 4x3 Option-B Orbital Sockets (orbital_socket_depth_vox = 1, z = 20 recessed behind z = 21!)
	# Same-side upper-left specular catchlight on BOTH eyes (never cross-eyed mirrored!)
	var shutter := int(expr["shutter_rows"])
	var lower_lift := int(expr["lower_lid_lift"])
	var catchlight_occluded := bool(expr["catchlight_occluded"])
	var lash_col := Color("#1a161c")
	var pupil_col := Color("#121016")
	var sclera_col := Color("#f5f7fb")
	var catchlight_col := Color("#ffffff")
	if eye_id == "arcane_luminous":
		sclera_col = iris_bright.lerp(Color.WHITE, 0.65)
	elif eye_id == "draconic_gold":
		sclera_col = Color("#f6e7c1")

	var eye_bases := [7, 15] # Left eye x=7..10, Right eye x=15..18 (4 wide, 3 tall y=12..14)
	var expr_name := str(expr["expression"])
	for side_i in range(2):
		var ex0: int = eye_bases[side_i]
		# Laughing joyful ^ ^ crescent eyes (clear top lash so ZERO stray double bar!)
		if expr_name == "laugh":
			for ex in range(ex0 - 1, ex0 + 5):
				_vox_set(cells, colors, channels, active, ex, 15, 21, skin, "skin_living")
			for ey in range(12, 15):
				for ex in range(ex0, ex0 + 4):
					_vox_set(cells, colors, channels, active, ex, ey, 21, skin, "eyelid_skin")
			_vox_set(cells, colors, channels, active, ex0, 13, 21, lash_col, "eyelid_skin")
			_vox_set(cells, colors, channels, active, ex0 + 1, 14, 21, lash_col, "eyelid_skin")
			_vox_set(cells, colors, channels, active, ex0 + 2, 14, 21, lash_col, "eyelid_skin")
			_vox_set(cells, colors, channels, active, ex0 + 3, 13, 21, lash_col, "eyelid_skin")
			continue
		# Carve recess at z = 21 so orbital_socket_depth_vox >= 1
		for ey in range(12, 15):
			for ex in range(ex0, ex0 + 4):
				_vox_clear(cells, ex, ey, 21)
				# Default sclera on recessed z = 20
				_vox_set(cells, colors, channels, active, ex, ey, 20, sclera_col, "eye_cornea")
		# Upper lash line on frame z = 21 at y = 15 (cleared when eyelid shutter drops!)
		if shutter == 0:
			for ex in range(ex0, ex0 + 4):
				_vox_set(cells, colors, channels, active, ex, 15, 21, lash_col, "eyelid_skin")
		else:
			for ex in range(ex0, ex0 + 4):
				_vox_set(cells, colors, channels, active, ex, 15, 21, skin, "skin_living")
		if eye_id in ["sharp_fox", "noble_elven"]:
			var outer_x := ex0 if side_i == 0 else ex0 + 3
			_vox_set(cells, colors, channels, active, outer_x, 15, 21, lash_col, "eyelid_skin")
			_vox_set(cells, colors, channels, active, outer_x + (-1 if side_i == 0 else 1), 15, 21, lash_col, "eyelid_skin")
		elif eye_id == "warm_droop":
			var outer_x := ex0 if side_i == 0 else ex0 + 3
			_vox_set(cells, colors, channels, active, outer_x, 14, 21, lash_col, "eyelid_skin")

		# Multi-voxel 2x3 / 3x3 iris & bounded pupil inside 4x3 recessed socket
		var gaze_shift := int(round(float(expr["gaze_x"]) * 1.0))
		var ix0 := clampi(ex0 + 1 + gaze_shift, ex0, ex0 + 2)
		for ey in range(12, 15):
			_vox_set(cells, colors, channels, active, ix0, ey, 20, iris_col if ey == 13 else (iris_deep if ey == 14 else iris_bright), "eye_cornea")
			_vox_set(cells, colors, channels, active, ix0 + 1, ey, 20, iris_col if ey == 13 else (iris_deep if ey == 14 else iris_bright), "eye_cornea")
		# Bounded pupil center
		if eye_id in ["fierce_slit", "draconic_gold"]:
			_vox_set(cells, colors, channels, active, ix0 + 1, 14, 20, pupil_col, "eye_cornea")
			_vox_set(cells, colors, channels, active, ix0 + 1, 13, 20, pupil_col, "eye_cornea")
			_vox_set(cells, colors, channels, active, ix0 + 1, 12, 20, pupil_col, "eye_cornea")
		elif eye_id == "bright_wide" or eye_id == "gentle_round":
			_vox_set(cells, colors, channels, active, ix0, 13, 20, pupil_col, "eye_cornea")
			_vox_set(cells, colors, channels, active, ix0 + 1, 13, 20, pupil_col, "eye_cornea")
			_vox_set(cells, colors, channels, active, ix0 + 1, 14, 20, pupil_col, "eye_cornea")
		else:
			_vox_set(cells, colors, channels, active, ix0 + 1, 13, 20, pupil_col, "eye_cornea")
		if eye_id == "stoic_narrow":
			for ex in range(ex0, ex0 + 4):
				_vox_set(cells, colors, channels, active, ex, 14, 21, skin_sh, "eyelid_skin")

		# Same-side upper-left specular catchlight on BOTH eyes (when not occluded by eyelid shutter!)
		if not catchlight_occluded:
			_vox_set(cells, colors, channels, active, ix0, 14, 20, catchlight_col, "eye_cornea")

		# Sliding flush upper-down eyelid shutter (0..3 rows) + lower lid cheek-raise smile
		for row in range(shutter):
			var sy := 14 - row
			for ex in range(ex0, ex0 + 4):
				var lid_c := lash_col if row == shutter - 1 else skin_sh
				_vox_set(cells, colors, channels, active, ex, sy, 21, lid_c, "eyelid_skin")
		if lower_lift > 0 and shutter < 3:
			for ex in range(ex0, ex0 + 4):
				_vox_set(cells, colors, channels, active, ex, 12, 21, skin_hi, "eyelid_skin")

	# 3. Flush Eyebrows (10 presets + live expression pitch/offset, clean 90-deg profile at z = 21!)
	var brow_col := hair_sh.lerp(hair_base, 0.35)
	for side_i in range(2):
		var bx0: int = eye_bases[side_i]
		var dy_expr: int = int(expr["brow_offset_l"]) if side_i == 0 else int(expr["brow_offset_r"])
		var tilt_expr: int = int(expr["brow_tilt_l"]) if side_i == 0 else int(expr["brow_tilt_r"])
		var base_y := 16 + dy_expr
		var thickness := 2 if brow_id in ["thick_bold", "bushy_rugged"] else 1
		for k in range(4):
			var bx := bx0 + k
			# Inner end is k=3 for left eye (side_i==0), k=0 for right eye (side_i==1)
			var inner_frac := float(k) / 3.0 if side_i == 0 else float(3 - k) / 3.0
			var shape_dy := 0
			match brow_id:
				"balanced_arch":
					shape_dy = 1 if (k == 1 or k == 2) else 0
				"sharp_angled":
					shape_dy = 1 if inner_frac < 0.4 else 0
				"slender_high":
					shape_dy = 1
				"gentle_soft":
					shape_dy = 1 if inner_frac > 0.35 else 0
				"knitted_stern":
					shape_dy = -1 if inner_frac > 0.6 else 0
				"expressive_curved":
					shape_dy = 1 if (k == 1 or k == 2) else 0
				"feathered_elven":
					shape_dy = 1 if inner_frac < 0.5 else 0
			var tilt_dy := int(round((inner_frac - 0.5) * float(tilt_expr)))
			var by := clampi(base_y + shape_dy + tilt_dy, 15, 19)
			for t_y in range(thickness):
				_vox_set(cells, colors, channels, active, bx, clampi(by + t_y, 15, 19), 21, brow_col, "hair_strand")

	# 4. Clean 1.25cm 90-degree Profile Nose (8 presets, subtle z = 22 relief max 1-2 voxels!)
	match nose_id:
		"balanced_straight":
			_vox_set(cells, colors, channels, active, 12, 11, 22, skin_hi, "skin_living")
			_vox_set(cells, colors, channels, active, 13, 11, 22, skin_hi, "skin_living")
			_vox_set(cells, colors, channels, active, 12, 12, 22, skin, "skin_living")
			_vox_set(cells, colors, channels, active, 13, 12, 22, skin, "skin_living")
		"small_button":
			_vox_set(cells, colors, channels, active, 12, 11, 22, skin_hi, "skin_living")
			_vox_set(cells, colors, channels, active, 13, 11, 22, skin_hi, "skin_living")
		"noble_aquiline":
			for ny in range(11, 15):
				_vox_set(cells, colors, channels, active, 12, ny, 22, skin_hi if ny >= 13 else skin, "skin_living")
				_vox_set(cells, colors, channels, active, 13, ny, 22, skin_hi if ny >= 13 else skin, "skin_living")
		"broad_sturdy":
			for ny in range(10, 13):
				for nx in range(11, 15):
					_vox_set(cells, colors, channels, active, nx, ny, 22, skin if ny == 12 else skin_sh, "skin_living")
		"upturned_petite":
			_vox_set(cells, colors, channels, active, 12, 12, 22, skin_hi, "skin_living")
			_vox_set(cells, colors, channels, active, 13, 12, 22, skin_hi, "skin_living")
		"long_slender":
			for ny in range(10, 14):
				_vox_set(cells, colors, channels, active, 12, ny, 22, skin_hi, "skin_living")
				_vox_set(cells, colors, channels, active, 13, ny, 22, skin_hi, "skin_living")
		"rugged_bridge":
			for ny in range(11, 15):
				_vox_set(cells, colors, channels, active, 12, ny, 22, skin_sh if ny == 13 else skin, "skin_living")
				_vox_set(cells, colors, channels, active, 13, ny, 22, skin_sh if ny == 13 else skin, "skin_living")
		"flat_soft":
			_vox_set(cells, colors, channels, active, 12, 11, 21, skin_hi, "skin_living")
			_vox_set(cells, colors, channels, active, 13, 11, 21, skin_hi, "skin_living")

	# 5. Mouth (8 base shapes + 12 lip colors + 12 live expressions + jaw open cavity!)
	var mouth_shape := str(expr["mouth_shape"])
	var cavity_col := Color("#421d24")
	var tooth_col := Color("#f4f1ea")
	var mw0 := 11
	var mw1 := 14
	if mouth_id == "wide_warm":
		mw0 = 10
		mw1 = 15
	elif mouth_id == "petite_rose":
		mw0 = 12
		mw1 = 13

	match mouth_shape:
		"smile":
			for mx in range(mw0, mw1 + 1):
				_vox_set(cells, colors, channels, active, mx, 8, 21, lip_col, "skin_living")
			_vox_set(cells, colors, channels, active, mw0 - 1, 9, 21, lip_shade, "skin_living")
			_vox_set(cells, colors, channels, active, mw1 + 1, 9, 21, lip_shade, "skin_living")
		"laugh_open":
			for mx in range(mw0, mw1 + 1):
				_vox_set(cells, colors, channels, active, mx, 9, 21, tooth_col, "skin_living")
				_vox_set(cells, colors, channels, active, mx, 8, 20, cavity_col, "skin_living")
				_vox_clear(cells, mx, 8, 21)
				_vox_set(cells, colors, channels, active, mx, 7, 21, lip_col, "skin_living")
		"frown_open":
			for mx in range(mw0, mw1 + 1):
				_vox_set(cells, colors, channels, active, mx, 9, 21, tooth_col, "skin_living")
				_vox_set(cells, colors, channels, active, mx, 8, 20, cavity_col, "skin_living")
				_vox_clear(cells, mx, 8, 21)
			_vox_set(cells, colors, channels, active, mw0 - 1, 7, 21, lip_shade, "skin_living")
			_vox_set(cells, colors, channels, active, mw1 + 1, 7, 21, lip_shade, "skin_living")
		"o_open", "fear_open":
			for mx in range(11, 15):
				_vox_clear(cells, mx, 8, 21)
				_vox_set(cells, colors, channels, active, mx, 8, 20, cavity_col, "skin_living")
			for mx in range(12, 14):
				_vox_clear(cells, mx, 7, 21)
				_vox_set(cells, colors, channels, active, mx, 7, 20, cavity_col, "skin_living")
				_vox_set(cells, colors, channels, active, mx, 9, 21, lip_col, "skin_living")
		"talk_open":
			for mx in range(mw0, mw1 + 1):
				_vox_set(cells, colors, channels, active, mx, 9, 21, lip_col, "skin_living")
				_vox_clear(cells, mx, 8, 21)
				_vox_set(cells, colors, channels, active, mx, 8, 20, cavity_col, "skin_living")
				_vox_set(cells, colors, channels, active, mx, 7, 21, lip_shade, "skin_living")
		"sad_down":
			for mx in range(mw0 + 1, mw1):
				_vox_set(cells, colors, channels, active, mx, 9, 21, lip_col, "skin_living")
			_vox_set(cells, colors, channels, active, mw0, 8, 21, lip_shade, "skin_living")
			_vox_set(cells, colors, channels, active, mw1, 8, 21, lip_shade, "skin_living")
		"smirk_asym":
			for mx in range(mw0, mw1 + 1):
				_vox_set(cells, colors, channels, active, mx, 8, 21, lip_col, "skin_living")
			_vox_set(cells, colors, channels, active, mw1 + 1, 9, 21, lip_shade, "skin_living")
		"firm":
			for mx in range(mw0, mw1 + 1):
				_vox_set(cells, colors, channels, active, mx, 8, 21, lip_shade, "skin_living")
		_:
			for mx in range(mw0, mw1 + 1):
				_vox_set(cells, colors, channels, active, mx, 8, 21, lip_col, "skin_living")
				if mouth_id == "full_soft":
					_vox_set(cells, colors, channels, active, mx, 7, 21, lip_shade, "skin_living")
			if mouth_id == "gentle_smile":
				_vox_set(cells, colors, channels, active, mw0 - 1, 9, 21, lip_shade, "skin_living")
				_vox_set(cells, colors, channels, active, mw1 + 1, 9, 21, lip_shade, "skin_living")
			elif mouth_id == "confident_smirk":
				_vox_set(cells, colors, channels, active, mw1 + 1, 9, 21, lip_shade, "skin_living")
	if mouth_id == "tusked_fierce":
		_vox_set(cells, colors, channels, active, 10, 8, 22, tooth_col, "skin_living")
		_vox_set(cells, colors, channels, active, 15, 8, 22, tooth_col, "skin_living")

	return _bake_voxel_meshes(cells, colors, channels, active)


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
	var ribbon_col := Color("#b53b42")
	var brass_col := Color("#d4a84f")
	var hat_clip := variant != "hair.default"
	var max_top_y := 22 if variant == "hair.under_helmet" else (23 if hat_clip else 26)

	# Scalp cap (smooth vertical hair-strand shading)
	for y in range(18, mini(25, max_top_y + 1)):
		for z in range(4, 22):
			for x in range(4, 22):
				var dx := absf(float(x) - 12.5)
				var dz := float(z) - 13.0
				var in_cap := dx <= 8.4 and dz >= -8.8 and dz <= 8.4
				if y <= 20 and z >= 18:
					in_cap = false # keep face clear unless bangs below
				if hair_id == "raider_mohawk" and dx > 2.2:
					in_cap = false
				if in_cap:
					var c := _hair_strand_shade(hair_base, hair_hi, hair_sh, x, y, z)
					_vox_set(cells, colors, channels, active, x, y, z, c, "hair_strand")

	# Back & side hair curtain tailored to each of the 20 hairstyles
	var back_min_y := 11
	var side_min_y := 13
	match hair_id:
		"short_crop", "slick_back":
			back_min_y = 14
			side_min_y = 15
		"tousled_bangs", "side_swept", "ranger_shag":
			back_min_y = 10
			side_min_y = 12
		"bob_cut":
			back_min_y = 9
			side_min_y = 9
		"wavy_shoulder", "noble_curls", "half_up_ribbon":
			back_min_y = 5
			side_min_y = 6
		"long_straight", "elven_cascades", "wild_mane":
			back_min_y = 1
			side_min_y = 4
		"high_ponytail", "samurai_topknot", "braided_crown":
			back_min_y = 13
			side_min_y = 14
		"twin_tails", "dwarven_double_braid":
			back_min_y = 11
			side_min_y = 11
		"textured_coils":
			back_min_y = 9
			side_min_y = 10
		"raider_mohawk":
			back_min_y = 13
			side_min_y = 19

	# Back volume
	for y in range(back_min_y, 20):
		for z in range(4, 7):
			for x in range(5, 21):
				if hair_id == "raider_mohawk" and absf(float(x) - 12.5) > 2.2:
					continue
				if hair_id == "wavy_shoulder" and (y % 4 == 0) and (x == 5 or x == 20):
					continue
				_vox_set(cells, colors, channels, active, x, y, z, _hair_strand_shade(hair_base, hair_hi, hair_sh, x, y, z), "hair_strand")

	# Side framing locks
	for y in range(side_min_y, 20):
		for z in range(7, 17):
			for sx: int in [4, 21]:
				if hair_id == "raider_mohawk":
					continue
				if z >= 15 and y < 14 and hair_id not in ["bob_cut", "long_straight", "elven_cascades", "wavy_shoulder", "noble_curls", "half_up_ribbon", "wild_mane"]:
					continue
				_vox_set(cells, colors, channels, active, sx, y, z, _hair_strand_shade(hair_base, hair_hi, hair_sh, sx, y, z), "hair_strand")

	# Bangs / front framing
	if hair_id in ["tousled_bangs", "side_swept", "bob_cut", "ranger_shag", "half_up_ribbon", "twin_tails", "high_ponytail"]:
		for x in range(6, 20):
			var drop := 18
			if hair_id == "side_swept":
				drop = 17 if x < 14 else 19
			elif hair_id == "tousled_bangs" or hair_id == "ranger_shag":
				drop = 17 + (x % 2)
			for y in range(drop, 22):
				_vox_set(cells, colors, channels, active, x, y, 21, _hair_strand_shade(hair_base, hair_hi, hair_sh, x, y, 21), "hair_strand")

	# Signature silhouettes (ponytail, twin tails, mohawk crest, topknot, crown braid, double braids, coils)
	if not hat_clip:
		if hair_id == "high_ponytail":
			for z in range(1, 5):
				for y in range(8, 24):
					for x in range(11, 15):
						if y >= 20 or z <= 3:
							_vox_set(cells, colors, channels, active, x, y, z, _hair_strand_shade(hair_base, hair_hi, hair_sh, x, y, z), "hair_strand")
			for x in range(11, 15):
				_vox_set(cells, colors, channels, active, x, 22, 4, ribbon_col, "silk_trim")
		elif hair_id == "twin_tails":
			for side_x: int in [2, 22]:
				for y in range(4, 19):
					for dx in range(2):
						for dz in range(2):
							_vox_set(cells, colors, channels, active, side_x + dx, y, 9 + dz, _hair_strand_shade(hair_base, hair_hi, hair_sh, side_x + dx, y, 9 + dz), "hair_strand")
				_vox_set(cells, colors, channels, active, side_x + (1 if side_x < 10 else 0), 18, 10, ribbon_col, "silk_trim")
		elif hair_id == "raider_mohawk":
			for y in range(22, 28):
				for z in range(6, 21):
					for x in range(11, 15):
						_vox_set(cells, colors, channels, active, x, y, z, _hair_strand_shade(hair_base, hair_hi, hair_sh, x, y, z), "hair_strand")
		elif hair_id == "samurai_topknot":
			for y in range(24, 28):
				for z in range(9, 14):
					for x in range(10, 16):
						_vox_set(cells, colors, channels, active, x, y, z, _hair_strand_shade(hair_base, hair_hi, hair_sh, x, y, z), "hair_strand")
			for x in range(10, 16):
				_vox_set(cells, colors, channels, active, x, 24, 13, ribbon_col, "silk_trim")
		elif hair_id == "braided_crown":
			for x in range(5, 21):
				_vox_set(cells, colors, channels, active, x, 24, 19, hair_hi if (x % 2 == 0) else hair_base, "hair_strand")
				_vox_set(cells, colors, channels, active, x, 24, 18, hair_base if (x % 2 == 0) else hair_sh, "hair_strand")
		elif hair_id == "dwarven_double_braid":
			for bx: int in [5, 19]:
				for y in range(2, 14):
					_vox_set(cells, colors, channels, active, bx, y, 16, hair_base if (y % 2 == 0) else hair_sh, "hair_strand")
					_vox_set(cells, colors, channels, active, bx + 1, y, 16, hair_hi if (y % 2 == 0) else hair_base, "hair_strand")
				_vox_set(cells, colors, channels, active, bx, 4, 16, brass_col, "brass_metal")
				_vox_set(cells, colors, channels, active, bx + 1, 4, 16, brass_col, "brass_metal")
		elif hair_id == "half_up_ribbon":
			for x in range(10, 16):
				_vox_set(cells, colors, channels, active, x, 17, 4, ribbon_col, "silk_trim")
		elif hair_id == "textured_coils":
			for y in range(21, 27):
				for z in range(4, 21):
					for x in range(3, 23):
						if absf(float(x) - 12.5) <= 9.2 and absf(float(z) - 12.5) <= 8.5:
							_vox_set(cells, colors, channels, active, x, y, z, _hair_strand_shade(hair_base, hair_hi, hair_sh, x, y, z), "hair_strand")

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

	var hair_base := Color.from_string(str(spec["hair_hex"]), Color("#663c26"))
	var hair_hi := Color.from_string(str(spec["hair_hi_hex"]), hair_base.lightened(0.22))
	var hair_sh := Color.from_string(str(spec["hair_sh_hex"]), hair_base.darkened(0.28))
	var brass_col := Color("#d4a84f")

	match beard_id:
		"light_stubble":
			for y in range(4, 8):
				for x in range(8, 18):
					if y == 7 and x >= 11 and x <= 14:
						continue
					_vox_set(cells, colors, channels, active, x, y, 22, hair_sh, "hair_strand")
		"trimmed_goatee":
			for y in range(3, 7):
				for x in range(10, 16):
					_vox_set(cells, colors, channels, active, x, y, 22, _hair_strand_shade(hair_base, hair_hi, hair_sh, x, y, 22), "hair_strand")
			for x in range(10, 16):
				_vox_set(cells, colors, channels, active, x, 9, 22, hair_base, "hair_strand")
		"short_full":
			for y in range(3, 10):
				for x in range(6, 20):
					if y >= 7 and y <= 8 and x >= 10 and x <= 15:
						continue
					_vox_set(cells, colors, channels, active, x, y, 22, _hair_strand_shade(hair_base, hair_hi, hair_sh, x, y, 22), "hair_strand")
		"ranger_beard":
			for y in range(1, 10):
				for x in range(6, 20):
					if y >= 7 and y <= 8 and x >= 10 and x <= 15:
						continue
					var span := 7 - maxi(0, 4 - y)
					if absf(float(x) - 12.5) <= float(span):
						_vox_set(cells, colors, channels, active, x, y, 22, _hair_strand_shade(hair_base, hair_hi, hair_sh, x, y, 22), "hair_strand")
		"dwarven_twin_braid":
			for y in range(3, 10):
				for x in range(6, 20):
					if y >= 7 and y <= 8 and x >= 10 and x <= 15:
						continue
					_vox_set(cells, colors, channels, active, x, y, 22, _hair_strand_shade(hair_base, hair_hi, hair_sh, x, y, 22), "hair_strand")
			for bx: int in [8, 15]:
				for y in range(0, 5):
					_vox_set(cells, colors, channels, active, bx, y, 22, hair_base, "hair_strand")
					_vox_set(cells, colors, channels, active, bx + 1, y, 22, hair_hi, "hair_strand")
				_vox_set(cells, colors, channels, active, bx, 1, 22, brass_col, "brass_metal")
				_vox_set(cells, colors, channels, active, bx + 1, 1, 22, brass_col, "brass_metal")
		"imperial_mustache":
			for x in range(8, 18):
				_vox_set(cells, colors, channels, active, x, 9, 22, _hair_strand_shade(hair_base, hair_hi, hair_sh, x, 9, 22), "hair_strand")
			_vox_set(cells, colors, channels, active, 7, 10, 22, hair_hi, "hair_strand")
			_vox_set(cells, colors, channels, active, 18, 10, 22, hair_hi, "hair_strand")
		"sage_long":
			for y in range(0, 10):
				for x in range(7, 19):
					if y >= 7 and y <= 8 and x >= 10 and x <= 15:
						continue
					var half_w := 6.0 - float(maxi(0, 5 - y)) * 0.65
					if absf(float(x) - 12.5) <= half_w:
						_vox_set(cells, colors, channels, active, x, y, 22, _hair_strand_shade(hair_base, hair_hi, hair_sh, x, y, 22), "hair_strand")

	return _bake_voxel_meshes(cells, colors, channels, active)


static func _bake_voxel_meshes(cells: PackedInt32Array, colors: PackedColorArray, channels: PackedStringArray, active: PackedInt32Array) -> Dictionary:
	var builders := {}
	var s := OPTION3_VOXEL_SIZE_M
	var ox := 12.5
	var oy := 4.0
	var oz := 13.0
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
	var face_sig := "v7o3::%s::%s::%s::%s::%s::%s::%d::%s::%s::%s" % [
		spec["face_shape"], spec["eyebrow"], spec["eye_shape"], spec["nose"],
		spec["mouth"], spec["expression"], int(spec["blink_stage"]),
		spec["skin_hex"], spec["iris_hex"], spec["lip_hex"],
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
			var h_sig := "v7o3_hair::%s::%s::%s" % [hair_id, variant, spec["hair_hex"]]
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
		var b_sig := "v7o3_beard::%s::%s" % [beard_id, spec["hair_hex"]]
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

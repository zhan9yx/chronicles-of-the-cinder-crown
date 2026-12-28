class_name SeedAtlasIconHelper
extends RefCounted

## Deterministic cached AtlasTexture & WebP Portrait loader for Freeport at Sundown UI.
## - Loads res://assets/ui/atlas/icon-manifest.json and atlas PNG pages once (cached).
## - Returns crisp AtlasTexture instances for any of the 756 micro-voxel sprites or aliases.
## - Loads res://assets/ui/portraits/<id>.webp (48 baked oil bust portraits) via manifest.
## - 100% safe in `godot --headless` mode with zero warnings and zero orphan node leaks.

const ATLAS_MANIFEST_PATH: String = "res://assets/ui/atlas/icon-manifest.json"
const PORTRAIT_MANIFEST_PATH: String = "res://assets/ui/portraits/manifest.json"

const PAGE_FILE_MAP: Dictionary = {
	"items_00": "res://assets/ui/atlas/items-00.png",
	"items_01": "res://assets/ui/atlas/items-01.png",
	"items_02": "res://assets/ui/atlas/items-02.png",
	"garments_00": "res://assets/ui/atlas/garments-00.png",
}

const SEMANTIC_ICON_ALIASES: Dictionary = {
	# Canonical 9-slot hotbar IDs
	"sword": "wpn_longsword",
	"greatsword": "wpn_greatsword",
	"bucket": "tool_watering_can",
	"wooden_bucket": "tool_watering_can",
	"water_staff": "item_potion_sapphire_blue",
	"staff": "wpn_archmage_staff",
	"fire_staff": "hud_spell_fireball",
	"pickaxe": "tool_iron_pickaxe",
	"ration": "food_artisan_crusty_bread_loaf",
	"bread": "food_artisan_crusty_bread_loaf",
	"potion": "item_potion_ruby_red",
	"mana_potion": "item_potion_sapphire_blue",
	"lantern": "tool_storm_oil_lantern",
	"map": "hud_world_map_scroll",
	"bow": "wpn_longbow",
	"fishing_rod": "tool_bamboo_fishing_rod",
	"torch": "tool_torch_lit",
	"shield": "arm_heraldic_iron_round_shield",
	"bandage": "item_linen_bandage_roll",
	"scroll": "item_wax_sealed_scroll",
	"warhammer": "wpn_warhammer",
	"campfire": "hud_campfire_rest",
	# Top-right quick icon bar & dock actions
	"backpack": "hud_backpack_knapsack",
	"inventory": "hud_backpack_knapsack",
	"wardrobe": "upper_elven_leafvein_embroidered_tunic",
	"lute": "wpn_lute_instrument",
	"journal": "hud_chronicle_codex",
	"codex": "item_ornate_brass_key",
	"compass": "tool_brass_compass",
	"hourglass": "tool_hourglass_timer",
	"dice": "item_d20_icosahedron_die",
	"mount": "arm_traveler_leather_boots",
	"astrolabe": "hud_astrolabe_deduction",
	"anvil": "furn_blacksmith_iron_anvil",
	"hotpot": "food_scorpion_mushroom_hotpot",
	# Equipment slots
	"main_hand": "wpn_longsword",
	"off_hand": "arm_heraldic_iron_round_shield",
	"head": "arm_ranger_hood",
	"torso": "upper_elven_leafvein_embroidered_tunic",
	"cloak": "arm_travel_cloak_brooch",
	"legs": "arm_iron_greaves_boots",
	"boots": "arm_traveler_leather_boots",
	"amulet": "arm_amulet_sun_medallion",
	# Chinese item display labels -> micro-voxel sprite IDs
	"晨曦长剑": "wpn_longsword",
	"淬火阔剑": "wpn_greatsword",
	"精铁矿镐": "tool_iron_pickaxe",
	"橡木水桶": "tool_watering_can",
	"烬火提灯": "tool_storm_oil_lantern",
	"铜纹圆盾": "arm_heraldic_iron_round_shield",
	"旅人兜帽": "arm_ranger_hood",
	"铜砧护目镜": "arm_true_eye_gold_monocle",
	"晨星头环": "hud_crown_sovereign",
	"日冠执政礼服": "upper_elven_leafvein_embroidered_tunic",
	"铜砧铆钉锻袍": "arm_plate_cuirass",
	"轻足游侠短衫": "arm_leather_brigandine",
	"晨星纹章半披风": "arm_travel_cloak_brooch",
	"荒野防雨斗篷": "hud_stealth_cloak_shadow",
	"行者粗呢长裤": "arm_iron_greaves_boots",
	"锻炉防火护腿": "arm_chainmail_hauberk",
	"加固皮靴": "arm_traveler_leather_boots",
	"涉水防滑靴": "arm_iron_greaves_boots",
	"初火徽记": "arm_amulet_sun_medallion",
	"水脉琉璃坠": "item_hexagram_mana_core",
	"炽誓古剑": "wpn_greatsword",
	"霜纹古锻锤": "wpn_warhammer",
}

static var _atlas_loaded: bool = false
static var _atlas_assets: Dictionary = {}
static var _atlas_aliases: Dictionary = {}
static var _page_textures: Dictionary = {}
static var _icon_cache: Dictionary = {}

static var _portraits_loaded: bool = false
static var _portrait_entries: Dictionary = {}
static var _portrait_race_map: Dictionary = {}
static var _portrait_role_map: Dictionary = {}
static var _portrait_textures: Dictionary = {}


static func clear_static_cache() -> void:
	_atlas_loaded = false
	_atlas_assets.clear()
	_atlas_aliases.clear()
	_page_textures.clear()
	_icon_cache.clear()
	_portraits_loaded = false
	_portrait_entries.clear()
	_portrait_race_map.clear()
	_portrait_role_map.clear()
	_portrait_textures.clear()


static func _ensure_atlas_manifest() -> void:
	if _atlas_loaded:
		return
	_atlas_loaded = true
	if not FileAccess.file_exists(ATLAS_MANIFEST_PATH):
		return
	var raw: String = FileAccess.get_file_as_string(ATLAS_MANIFEST_PATH)
	if raw.is_empty():
		return
	var parsed: Variant = JSON.parse_string(raw)
	if parsed is Dictionary:
		var d: Dictionary = parsed as Dictionary
		var assets_var: Variant = d.get("assets", {})
		if assets_var is Dictionary:
			_atlas_assets = assets_var as Dictionary
		var aliases_var: Variant = d.get("aliases", {})
		if aliases_var is Dictionary:
			_atlas_aliases = aliases_var as Dictionary


static func _ensure_portrait_manifest() -> void:
	if _portraits_loaded:
		return
	_portraits_loaded = true
	if not FileAccess.file_exists(PORTRAIT_MANIFEST_PATH):
		return
	var raw: String = FileAccess.get_file_as_string(PORTRAIT_MANIFEST_PATH)
	if raw.is_empty():
		return
	var parsed: Variant = JSON.parse_string(raw)
	if parsed is Dictionary:
		var d: Dictionary = parsed as Dictionary
		var p_var: Variant = d.get("portraits", {})
		if p_var is Dictionary:
			_portrait_entries = p_var as Dictionary
		var r_var: Variant = d.get("race_map", {})
		if r_var is Dictionary:
			_portrait_race_map = r_var as Dictionary
		var role_var: Variant = d.get("role_map", {})
		if role_var is Dictionary:
			_portrait_role_map = role_var as Dictionary


static func _load_texture_safe(res_path: String) -> Texture2D:
	if res_path.is_empty():
		return null
	if ResourceLoader.exists(res_path):
		var loaded: Resource = ResourceLoader.load(res_path)
		if loaded is Texture2D:
			return loaded as Texture2D
	if FileAccess.file_exists(res_path):
		var bytes: PackedByteArray = FileAccess.get_file_as_bytes(res_path)
		if not bytes.is_empty():
			var img := Image.new()
			var err: Error = ERR_FILE_UNRECOGNIZED
			if res_path.ends_with(".webp"):
				err = img.load_webp_from_buffer(bytes)
			elif res_path.ends_with(".png"):
				err = img.load_png_from_buffer(bytes)
			if err == OK and not img.is_empty():
				return ImageTexture.create_from_image(img)
	var abs_path: String = ProjectSettings.globalize_path(res_path)
	if FileAccess.file_exists(abs_path):
		var img_fs := Image.load_from_file(abs_path)
		if img_fs != null and not img_fs.is_empty():
			return ImageTexture.create_from_image(img_fs)
	return null


static func _get_page_texture(page_id: String) -> Texture2D:
	if _page_textures.has(page_id):
		return _page_textures[page_id] as Texture2D
	var res_path: String = str(PAGE_FILE_MAP.get(page_id, ""))
	if res_path.is_empty():
		return null
	var tex: Texture2D = _load_texture_safe(res_path)
	if tex != null:
		_page_textures[page_id] = tex
	return tex


static func resolve_icon_id(raw_id: String) -> String:
	_ensure_atlas_manifest()
	var key: String = raw_id.strip_edges()
	if key.is_empty():
		return "wpn_longsword"
	if _atlas_assets.has(key):
		return key
	if SEMANTIC_ICON_ALIASES.has(key):
		var mapped: String = str(SEMANTIC_ICON_ALIASES[key])
		if _atlas_assets.has(mapped):
			return mapped
	var lower_k: String = key.to_lower()
	if _atlas_assets.has(lower_k):
		return lower_k
	if SEMANTIC_ICON_ALIASES.has(lower_k):
		var mapped_l: String = str(SEMANTIC_ICON_ALIASES[lower_k])
		if _atlas_assets.has(mapped_l):
			return mapped_l
	if _atlas_aliases.has(lower_k):
		var alias_target: String = str(_atlas_aliases[lower_k])
		if _atlas_assets.has(alias_target):
			return alias_target
	return "wpn_longsword"


static func get_item_icon(item_or_alias_id: String) -> AtlasTexture:
	_ensure_atlas_manifest()
	var resolved_id: String = resolve_icon_id(item_or_alias_id)
	if _icon_cache.has(resolved_id):
		return _icon_cache[resolved_id] as AtlasTexture
	var entry_var: Variant = _atlas_assets.get(resolved_id, null)
	if not (entry_var is Dictionary):
		return null
	var entry: Dictionary = entry_var as Dictionary
	var page_id: String = str(entry.get("page", ""))
	var rect_arr: Variant = entry.get("rect", null)
	if page_id.is_empty() or not (rect_arr is Array) or (rect_arr as Array).size() < 4:
		return null
	var sheet: Texture2D = _get_page_texture(page_id)
	if sheet == null:
		return null
	var r: Array = rect_arr as Array
	var atlas := AtlasTexture.new()
	atlas.atlas = sheet
	atlas.region = Rect2(float(r[0]), float(r[1]), float(r[2]), float(r[3]))
	atlas.filter_clip = true
	_icon_cache[resolved_id] = atlas
	return atlas


static func has_item_icon(item_or_alias_id: String) -> bool:
	_ensure_atlas_manifest()
	var key: String = item_or_alias_id.strip_edges()
	var lower_k: String = key.to_lower()
	return (
		_atlas_assets.has(key)
		or _atlas_assets.has(lower_k)
		or SEMANTIC_ICON_ALIASES.has(key)
		or SEMANTIC_ICON_ALIASES.has(lower_k)
		or _atlas_aliases.has(lower_k)
	)


static func get_atlas_sprite_count() -> int:
	_ensure_atlas_manifest()
	return _atlas_assets.size()


static func resolve_portrait_id(key_or_role_or_race: String) -> String:
	_ensure_portrait_manifest()
	var k: String = key_or_role_or_race.strip_edges()
	if k.is_empty():
		return "hero_dwarf_ranger"
	if _portrait_entries.has(k):
		return k
	var low: String = k.to_lower()
	if _portrait_entries.has(low):
		return low
	if _portrait_race_map.has(low):
		return str(_portrait_race_map[low])
	if _portrait_role_map.has(low):
		return str(_portrait_role_map[low])
	# Substring matching for common NPC / race keywords
	if low.contains("tomas") or low.contains("miller") or k.contains("托马斯") or k.contains("磨坊"):
		return "npc_blacksmith"
	if low.contains("smith") or low.contains("anvil") or k.contains("铁匠"):
		return "npc_blacksmith"
	if low.contains("dwarf") or k.contains("矮人") or k.contains("索林"):
		return "hero_dwarf_ranger"
	if low.contains("elf") or k.contains("精灵") or k.contains("艾琳"):
		return "hero_woodelf_druid"
	if low.contains("gnome") or k.contains("侏儒"):
		return "hero_gnome_artificer"
	if low.contains("halfling") or k.contains("半身人"):
		return "hero_halfling_bard"
	if low.contains("orc") or k.contains("半兽人"):
		return "hero_halforc_barbarian"
	if low.contains("aasimar") or k.contains("阿斯莫"):
		return "hero_aasimar_cleric"
	if low.contains("kael") or k.contains("凯尔"):
		return "hero_human_mercenary"
	return "hero_human_paladin"


static func get_portrait_texture(key_or_role_or_race: String) -> Texture2D:
	_ensure_portrait_manifest()
	var pid: String = resolve_portrait_id(key_or_role_or_race)
	if _portrait_textures.has(pid):
		return _portrait_textures[pid] as Texture2D
	var res_path: String = "res://assets/ui/portraits/%s.webp" % pid
	if _portrait_entries.has(pid):
		var entry: Dictionary = _portrait_entries[pid] as Dictionary
		var entry_res: String = str(entry.get("res_path", res_path))
		if not entry_res.is_empty():
			res_path = entry_res
	var tex: Texture2D = _load_texture_safe(res_path)
	if tex != null:
		_portrait_textures[pid] = tex
	return tex


static func get_portrait_count() -> int:
	_ensure_portrait_manifest()
	return _portrait_entries.size()


static func get_all_portrait_ids() -> PackedStringArray:
	_ensure_portrait_manifest()
	var keys: Array = _portrait_entries.keys()
	keys.sort()
	var out: PackedStringArray = PackedStringArray()
	for k: Variant in keys:
		out.append(str(k))
	return out


static func clear_cache() -> void:
	_icon_cache.clear()
	_page_textures.clear()
	_portrait_textures.clear()
	_atlas_assets.clear()
	_atlas_aliases.clear()
	_portrait_entries.clear()
	_portrait_race_map.clear()
	_portrait_role_map.clear()
	_atlas_loaded = false
	_portraits_loaded = false

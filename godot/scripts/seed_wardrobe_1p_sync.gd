class_name SeedWardrobe1pSync
extends Node

## V04-WARDROBE-SYNC (Astra V03-V): Unified 3P Equipped Garment <-> 1P Sculpted
## Sleeve/Bracer Sync + Authoritative Equipment Stats & F5/F9 Persistence.
##
## Responsibilities:
## - Maintains a declarative Garment Visual & Stat Registry covering swappable
##   chest, cloak, and bracer outfits (Royal Morningstar Surcoat, Guild Artisan
##   Leather Vest, Harbor Mariner Oilskin Coat, Frostpeak Fur Cloak, Vanguard
##   Ironclad Vambraces, Bare Traveler Linen, Emerald Ranger Tunic, Vanguard
##   Ironplate Cuirass, plus paired cloaks/bracers and Inventory UI labels).
## - Synchronizes 3P WearableFitter mounts (real catalog .glb when baked or
##   sculpted ArrayMesh fallback with ZERO BoxMesh and ZERO root-bone fallbacks)
##   plus live XpbdClothCollider zero-clipping cape configuration.
## - Synchronizes 1P sculpted arms/sleeves/bracers (`fp_first_person_arms_hands.glb`
##   voxel-atlas ShaderMaterial AND procedural SculptedHandsRig StandardMaterial3D)
##   so sleeve primary/secondary tint, trim gold/iron/copper roughness & metallic,
##   and leather vambrace tint & wetness gloss match 1:1 while preserving living
##   hand skin (semantic ID 32) untouched.
## - Computes deterministic equipment stat modifiers (armor rating, stamina regen,
##   cold/rain thermal resistance, encumbrance weight) and pushes them cleanly to
##   SeedRpgProgressionV2 and SeedHud.
## - Supports atomic deterministic F5/F9 export_state() / import_state() with 0 leaks.

signal wardrobe_synced(snapshot: Dictionary)
signal outfit_item_equipped(slot: String, item_id: String, summary: Dictionary)
signal fp_material_overrides_applied(overrides: Dictionary)
signal equipment_stats_recalculated(stats: Dictionary)
signal glove_style_changed(glove_style: String, item_id: String)
signal appearance_skin_synced(skin_state: Dictionary)
signal equipment_instance_synced(weapon_state: Dictionary)
signal wetness_synced(wetness_01: float, summary: Dictionary)

const SCHEMA_VERSION: int = 1
const V7_STYLE_ID: String = "teardown_v7_option3"
const V7_BODY_PITCH_M: float = 0.03125
const V7_HAND_PITCH_M: float = 0.015625
const Armory := preload("res://scripts/seed_armory.gd")
const ThirdArmory := preload("res://scripts/seed_third_armory.gd")
const Wardrobe := preload("res://scripts/seed_wardrobe_runtime.gd")
const VOXEL_ATLAS_SHADER_PATH: String = "res://shaders/voxel_atlas.gdshader"
const VALID_SLOTS: Array[String] = ["torso", "cloak", "bracer", "glove"]
const VALID_GLOVE_STYLES: Array[String] = ["none", "half_finger", "full_leather"]
const VALID_FP_HAND_POSES: Array[String] = [
	"weapon_grip",
	"bucket_carry",
	"staff_channel",
	"pickaxe_grip",
	"lantern_hold",
	"bow_draw",
	"item_hold",
	"open_idle",
]
const V2_SYNC_CHANNELS: Array[String] = [
	"skin",
	"sleeve_cuff",
	"bracer_lr",
	"glove",
	"equipment_instance",
	"wetness",
]

const DEFAULT_SKIN_BASE_COLOR: Color = Color(0.863, 0.643, 0.490, 1.0)
const DEFAULT_SKIN_WARM_COLOR: Color = Color(0.796, 0.561, 0.412, 1.0)
const DEFAULT_SKIN_SHADOW_COLOR: Color = Color(0.612, 0.384, 0.267, 1.0)

const REGIONAL_DYE_PALETTES: Dictionary = {
	"steppe_blue": {
		"primary": "#284c7a",
		"secondary": "#9b2c26",
		"accent": "#d9a441",
		"metal": "#b8bfc9",
		"leather": "#593b25",
	},
	"steppe_umber": {
		"primary": "#7d4b2d",
		"secondary": "#459c94",
		"accent": "#e2d4b7",
		"metal": "#c49448",
		"leather": "#4a301e",
	},
	"steppe_crimson": {
		"primary": "#8c2c2c",
		"secondary": "#264666",
		"accent": "#dfb14c",
		"metal": "#c89d4c",
		"leather": "#523522",
	},
	"steppe_jade": {
		"primary": "#2f6b5d",
		"secondary": "#8d3428",
		"accent": "#e2d4b7",
		"metal": "#b4bcc7",
		"leather": "#614129",
	},
	"steppe_ochre": {
		"primary": "#b57e32",
		"secondary": "#263c5c",
		"accent": "#e4c47a",
		"metal": "#8c949e",
		"leather": "#4d321f",
	},
}

const FALLBACK_SKIN_PALETTES: Dictionary = {
	"skin_porcelain_01": {"skinBase": "#f1d6c3", "skinWarm": "#e4b99d", "skinShadow": "#be9278"},
	"skin_ivory_02": {"skinBase": "#ebd0b8", "skinWarm": "#dfb492", "skinShadow": "#b68b6e"},
	"skin_peach_03": {"skinBase": "#e4b892", "skinWarm": "#d59c72", "skinShadow": "#ab7956"},
	"skin_warm_ochre_04": {"skinBase": "#dfb18b", "skinWarm": "#cd956b", "skinShadow": "#a3704d"},
	"skin_olive_05": {"skinBase": "#cfa57d", "skinWarm": "#bc8c61", "skinShadow": "#916945"},
	"skin_sun_tanned_06": {"skinBase": "#c99368", "skinWarm": "#b4784d", "skinShadow": "#895734"},
	"skin_steppe_bronze_07": {"skinBase": "#c28a5e", "skinWarm": "#ad7046", "skinShadow": "#82502f"},
	"skin_amber_08": {"skinBase": "#b77c52", "skinWarm": "#a1643c", "skinShadow": "#784627"},
	"skin_caramel_09": {"skinBase": "#a96e49", "skinWarm": "#925735", "skinShadow": "#6b3d23"},
	"skin_chestnut_10": {"skinBase": "#945b3b", "skinWarm": "#7d472b", "skinShadow": "#59301c"},
	"skin_umber_11": {"skinBase": "#7c4930", "skinWarm": "#663822", "skinShadow": "#472415"},
	"skin_deep_ebony_12": {"skinBase": "#5e3826", "skinWarm": "#4c2b1c", "skinShadow": "#341b11"},
	"skin_drow_slate_01": {"skinBase": "#524c63", "skinWarm": "#665e7a", "skinShadow": "#373245"},
	"skin_orc_sage_01": {"skinBase": "#7c9070", "skinWarm": "#6a7e5f", "skinShadow": "#4d5e45"},
	"skin_tiefling_cinder_01": {"skinBase": "#b84a4a", "skinWarm": "#9e3b3b", "skinShadow": "#732727"},
	"skin_dragon_bronze_01": {"skinBase": "#b07d48", "skinWarm": "#966636", "skinShadow": "#6b4724"},
	"skin_goliath_granite_01": {"skinBase": "#94a3b8", "skinWarm": "#7f8fa6", "skinShadow": "#5b697d"},
	"skin_myconid_pearl_01": {"skinBase": "#cbd5e1", "skinWarm": "#b3c0d1", "skinShadow": "#8896a8"},
}

const DEFAULT_EQUIPPED_SLOTS: Dictionary = {
	"torso": "royal_morningstar_surcoat",
	"cloak": "morningstar_heraldic_halfcape",
	"bracer": "bracer_auto",
	"glove": "glove_none",
}

const OUTFIT_PRESETS: Dictionary = {
	"royal_morningstar": {
		"torso": "royal_morningstar_surcoat",
		"cloak": "morningstar_heraldic_halfcape",
		"bracer": "artisan_stitched_leather_bracers",
	},
	"guild_artisan": {
		"torso": "guild_artisan_leather_vest",
		"cloak": "cloak_none",
		"bracer": "artisan_stitched_leather_bracers",
	},
	"harbor_mariner": {
		"torso": "harbor_mariner_oilskin_coat",
		"cloak": "cloak_none",
		"bracer": "mariner_waxed_cuff_bracers",
	},
	"frostpeak_warden": {
		"torso": "guild_artisan_leather_vest",
		"cloak": "frostpeak_fur_cloak",
		"bracer": "artisan_stitched_leather_bracers",
	},
	"emerald_ranger": {
		"torso": "emerald_ranger_tunic",
		"cloak": "frostpeak_fur_cloak",
		"bracer": "artisan_stitched_leather_bracers",
	},
	"vanguard_ironplate": {
		"torso": "vanguard_ironplate_cuirass",
		"cloak": "morningstar_heraldic_halfcape",
		"bracer": "vanguard_ironclad_vambraces",
	},
	"bare_traveler": {
		"torso": "bare_traveler_linen",
		"cloak": "cloak_none",
		"bracer": "linen_wrist_wraps",
	},
	"steppe_deel_a": {
		"torso": "steppe_deel_coat_a",
		"cloak": "steppe_deel_quiver_a",
		"bracer": "steppe_deel_bracers_a",
		"glove": "glove_none",
	},
	"steppe_deel": {
		"torso": "steppe_deel_coat_a",
		"cloak": "steppe_deel_quiver_a",
		"bracer": "steppe_deel_bracers_a",
		"glove": "glove_none",
	},
	"steppe_falconer_b": {
		"torso": "steppe_falconer_brigandine_b",
		"cloak": "steppe_falconer_cloak_b",
		"bracer": "steppe_falconer_gauntlet_b",
		"glove": "steppe_falconer_half_gloves",
	},
	"steppe_falconer": {
		"torso": "steppe_falconer_brigandine_b",
		"cloak": "steppe_falconer_cloak_b",
		"bracer": "steppe_falconer_gauntlet_b",
		"glove": "steppe_falconer_half_gloves",
	},
}

const GARMENT_REGISTRY: Dictionary = {
	# ------------------------------------------------------------------------
	# Chest / Torso Garments
	# ------------------------------------------------------------------------
	"royal_morningstar_surcoat": {
		"item_id": "royal_morningstar_surcoat",
		"slot": "torso",
		"name_en": "Royal Morningstar Surcoat",
		"name_zh": "晨星纹章礼服",
		"ui_label_zh": "日冠执政礼服",
		"aliases": [
			"c3_ms_garment_suncrest_chancellor_surcoat",
			"日冠执政礼服",
			"晨星纹章礼服",
			"晨星纹章长袍",
			"royal_blue_surcoat",
			"morningstar_surcoat",
		],
		"catalog_entry_id": "c3_ms_garment_suncrest_chancellor_surcoat",
		"rpg_item_id": "c3_ms_garment_suncrest_chancellor_surcoat",
		"mount_slots": ["torso"],
		"body_radius": 0.28,
		"fallback_dims": [0.48, 0.58, 0.29],
		"primary_color": [0.165, 0.263, 0.400, 1.0],
		"accent_color": [0.898, 0.733, 0.322, 1.0],
		"fp_override": {
			"sleeve_primary_tint": [0.165, 0.263, 0.400, 1.0],
			"sleeve_secondary_tint": [0.894, 0.855, 0.776, 1.0],
			"sleeve_roughness": 0.84,
			"sleeve_metallic": 0.02,
			"trim_material": "gold",
			"trim_tint": [0.898, 0.733, 0.322, 1.0],
			"trim_roughness": 0.26,
			"trim_metallic": 0.90,
			"vambrace_tint": [0.424, 0.243, 0.137, 1.0],
			"vambrace_roughness": 0.72,
			"vambrace_metallic": 0.04,
			"vambrace_wetness_gloss": 0.12,
		},
		"stats": {
			"armor_rating": 14.0,
			"stamina_regen_mult": 1.00,
			"cold_resist": 18.0,
			"rain_resist": 15.0,
			"encumbrance_kg": 4.2,
			"atk": 0,
			"def": 8,
			"mag": 10,
			"hp": 15,
			"mana": 20,
			"stamina": 5,
		},
	},
	"guild_artisan_leather_vest": {
		"item_id": "guild_artisan_leather_vest",
		"slot": "torso",
		"name_en": "Guild Artisan Leather Vest",
		"name_zh": "铜砧工匠皮甲背心",
		"ui_label_zh": "铜砧铆钉锻袍",
		"aliases": [
			"c3_ca_garment_runesmith_leather_apron_coat",
			"铜砧铆钉锻袍",
			"铜砧工匠皮甲背心",
			"符文铁匠皮围裙大衣",
			"artisan_leather_vest",
			"guild_leather_vest",
		],
		"catalog_entry_id": "c3_ca_garment_runesmith_leather_apron_coat",
		"rpg_item_id": "c3_ca_garment_runesmith_leather_apron_coat",
		"mount_slots": ["torso"],
		"body_radius": 0.29,
		"fallback_dims": [0.50, 0.56, 0.30],
		"primary_color": [0.460, 0.270, 0.165, 1.0],
		"accent_color": [0.785, 0.465, 0.260, 1.0],
		"fp_override": {
			"sleeve_primary_tint": [0.460, 0.270, 0.165, 1.0],
			"sleeve_secondary_tint": [0.740, 0.655, 0.540, 1.0],
			"sleeve_roughness": 0.76,
			"sleeve_metallic": 0.04,
			"trim_material": "copper",
			"trim_tint": [0.785, 0.465, 0.260, 1.0],
			"trim_roughness": 0.32,
			"trim_metallic": 0.86,
			"vambrace_tint": [0.355, 0.200, 0.118, 1.0],
			"vambrace_roughness": 0.66,
			"vambrace_metallic": 0.08,
			"vambrace_wetness_gloss": 0.18,
		},
		"stats": {
			"armor_rating": 20.0,
			"stamina_regen_mult": 0.98,
			"cold_resist": 22.0,
			"rain_resist": 20.0,
			"encumbrance_kg": 6.4,
			"atk": 5,
			"def": 11,
			"mag": 4,
			"hp": 18,
			"mana": 8,
			"stamina": 12,
		},
	},
	"harbor_mariner_oilskin_coat": {
		"item_id": "harbor_mariner_oilskin_coat",
		"slot": "torso",
		"name_en": "Harbor Mariner Oilskin Coat",
		"name_zh": "灰港海员油布大衣",
		"ui_label_zh": "灰港海员油布大衣",
		"aliases": [
			"c3_gh_garment_corsair_admiral_sea_coat",
			"灰港海商大衣",
			"灰港海员油布大衣",
			"海员油布大衣",
			"mariner_oilskin_coat",
			"oilskin_coat",
		],
		"catalog_entry_id": "c3_gh_garment_corsair_admiral_sea_coat",
		"rpg_item_id": "c3_gh_garment_corsair_admiral_sea_coat",
		"mount_slots": ["torso"],
		"body_radius": 0.29,
		"fallback_dims": [0.50, 0.64, 0.30],
		"primary_color": [0.145, 0.275, 0.305, 1.0],
		"accent_color": [0.760, 0.615, 0.290, 1.0],
		"fp_override": {
			"sleeve_primary_tint": [0.145, 0.275, 0.305, 1.0],
			"sleeve_secondary_tint": [0.690, 0.665, 0.580, 1.0],
			"sleeve_roughness": 0.42,
			"sleeve_metallic": 0.05,
			"trim_material": "brass",
			"trim_tint": [0.760, 0.615, 0.290, 1.0],
			"trim_roughness": 0.36,
			"trim_metallic": 0.82,
			"vambrace_tint": [0.240, 0.165, 0.125, 1.0],
			"vambrace_roughness": 0.44,
			"vambrace_metallic": 0.05,
			"vambrace_wetness_gloss": 0.62,
		},
		"stats": {
			"armor_rating": 16.0,
			"stamina_regen_mult": 1.04,
			"cold_resist": 24.0,
			"rain_resist": 65.0,
			"encumbrance_kg": 4.8,
			"atk": 2,
			"def": 9,
			"mag": 6,
			"hp": 12,
			"mana": 12,
			"stamina": 18,
		},
	},
	"emerald_ranger_tunic": {
		"item_id": "emerald_ranger_tunic",
		"slot": "torso",
		"name_en": "Emerald Ranger Tunic",
		"name_zh": "翠林游侠短衫",
		"ui_label_zh": "轻足游侠短衫",
		"aliases": [
			"轻足游侠短衫",
			"翠林游侠短衫",
			"ranger_tunic",
			"emerald_ranger",
		],
		"catalog_entry_id": "",
		"rpg_item_id": "c3_gh_garment_corsair_admiral_sea_coat",
		"mount_slots": ["torso"],
		"body_radius": 0.26,
		"fallback_dims": [0.46, 0.54, 0.27],
		"primary_color": [0.145, 0.420, 0.255, 1.0],
		"accent_color": [0.675, 0.545, 0.295, 1.0],
		"fp_override": {
			"sleeve_primary_tint": [0.145, 0.420, 0.255, 1.0],
			"sleeve_secondary_tint": [0.815, 0.785, 0.675, 1.0],
			"sleeve_roughness": 0.88,
			"sleeve_metallic": 0.01,
			"trim_material": "bronze",
			"trim_tint": [0.675, 0.545, 0.295, 1.0],
			"trim_roughness": 0.38,
			"trim_metallic": 0.78,
			"vambrace_tint": [0.320, 0.215, 0.130, 1.0],
			"vambrace_roughness": 0.68,
			"vambrace_metallic": 0.03,
			"vambrace_wetness_gloss": 0.15,
		},
		"stats": {
			"armor_rating": 12.0,
			"stamina_regen_mult": 1.14,
			"cold_resist": 20.0,
			"rain_resist": 28.0,
			"encumbrance_kg": 2.8,
			"atk": 4,
			"def": 7,
			"mag": 3,
			"hp": 10,
			"mana": 8,
			"stamina": 22,
		},
	},
	"vanguard_ironplate_cuirass": {
		"item_id": "vanguard_ironplate_cuirass",
		"slot": "torso",
		"name_en": "Vanguard Ironplate Cuirass",
		"name_zh": "先锋精铁胸甲",
		"ui_label_zh": "先锋精铁胸甲",
		"aliases": [
			"c2_ward_upper_copperanvil_riveted_forgecoat",
			"铜砧铆钉工匠外套",
			"vanguard_ironplate",
			"先锋精铁胸甲",
			"先锋重甲",
		],
		"catalog_entry_id": "c2_ward_upper_copperanvil_riveted_forgecoat",
		"rpg_item_id": "c2_ward_upper_copperanvil_riveted_forgecoat",
		"mount_slots": ["torso"],
		"body_radius": 0.31,
		"fallback_dims": [0.54, 0.58, 0.34],
		"primary_color": [0.420, 0.455, 0.500, 1.0],
		"accent_color": [0.710, 0.740, 0.780, 1.0],
		"fp_override": {
			"sleeve_primary_tint": [0.380, 0.415, 0.460, 1.0],
			"sleeve_secondary_tint": [0.560, 0.585, 0.620, 1.0],
			"sleeve_roughness": 0.48,
			"sleeve_metallic": 0.62,
			"trim_material": "iron",
			"trim_tint": [0.710, 0.740, 0.780, 1.0],
			"trim_roughness": 0.26,
			"trim_metallic": 0.92,
			"vambrace_tint": [0.510, 0.540, 0.580, 1.0],
			"vambrace_roughness": 0.30,
			"vambrace_metallic": 0.86,
			"vambrace_wetness_gloss": 0.24,
		},
		"stats": {
			"armor_rating": 34.0,
			"stamina_regen_mult": 0.86,
			"cold_resist": 14.0,
			"rain_resist": 22.0,
			"encumbrance_kg": 12.5,
			"atk": 3,
			"def": 14,
			"mag": 0,
			"hp": 25,
			"mana": 0,
			"stamina": 10,
		},
	},
	"bare_traveler_linen": {
		"item_id": "bare_traveler_linen",
		"slot": "torso",
		"name_en": "Bare Traveler Linen",
		"name_zh": "旅人素麻衬衫",
		"ui_label_zh": "旅人素麻衬衫",
		"aliases": [
			"旅人素麻衬衫",
			"素麻旅服",
			"traveler_linen",
			"bare_linen",
		],
		"catalog_entry_id": "",
		"rpg_item_id": "",
		"mount_slots": ["torso"],
		"body_radius": 0.25,
		"fallback_dims": [0.45, 0.52, 0.26],
		"primary_color": [0.845, 0.800, 0.715, 1.0],
		"accent_color": [0.545, 0.455, 0.340, 1.0],
		"fp_override": {
			"sleeve_primary_tint": [0.845, 0.800, 0.715, 1.0],
			"sleeve_secondary_tint": [0.915, 0.885, 0.815, 1.0],
			"sleeve_roughness": 0.92,
			"sleeve_metallic": 0.00,
			"trim_material": "twine",
			"trim_tint": [0.545, 0.455, 0.340, 1.0],
			"trim_roughness": 0.82,
			"trim_metallic": 0.05,
			"vambrace_tint": [0.520, 0.370, 0.245, 1.0],
			"vambrace_roughness": 0.80,
			"vambrace_metallic": 0.02,
			"vambrace_wetness_gloss": 0.05,
		},
		"stats": {
			"armor_rating": 4.0,
			"stamina_regen_mult": 1.18,
			"cold_resist": 8.0,
			"rain_resist": 5.0,
			"encumbrance_kg": 1.1,
			"atk": 0,
			"def": 2,
			"mag": 0,
			"hp": 0,
			"mana": 5,
			"stamina": 15,
		},
	},
	# ------------------------------------------------------------------------
	# Cloak / Back Garments (with XpbdClothCollider zero-clipping cape config)
	# ------------------------------------------------------------------------
	"morningstar_heraldic_halfcape": {
		"item_id": "morningstar_heraldic_halfcape",
		"slot": "cloak",
		"name_en": "Morningstar Heraldic Halfcape",
		"name_zh": "晨星纹章半披风",
		"ui_label_zh": "晨星纹章半披风",
		"aliases": [
			"c2_ward_cloak_morningstar_heraldic_halfcape",
			"晨星纹章半披风",
			"晨星半披风",
			"heraldic_halfcape",
		],
		"catalog_entry_id": "c2_ward_cloak_morningstar_heraldic_halfcape",
		"rpg_item_id": "c2_ward_cloak_morningstar_heraldic_halfcape",
		"mount_slots": ["cloak"],
		"body_radius": 0.28,
		"fallback_dims": [0.48, 0.78, 0.08],
		"primary_color": [0.180, 0.280, 0.440, 1.0],
		"accent_color": [0.898, 0.733, 0.322, 1.0],
		"xpbd_cape_config": {
			"enabled": true,
			"kind": "cape",
			"cols": 6,
			"rows": 8,
			"width_m": 0.46,
			"length_m": 0.80,
			"safety_margin_m": 0.025,
			"weapon_scabbard_enabled": true,
			"substeps": 2,
			"solver_iters": 2,
		},
		"fp_override": {
			"cuff_accent_blend": 0.0,
			"sleeve_roughness_delta": 0.0,
			"wetness_gloss_bonus": 0.0,
		},
		"stats": {
			"armor_rating": 5.0,
			"stamina_regen_mult": 1.00,
			"cold_resist": 14.0,
			"rain_resist": 16.0,
			"encumbrance_kg": 1.6,
			"atk": 1,
			"def": 5,
			"mag": 4,
			"hp": 10,
			"mana": 10,
			"stamina": 8,
		},
	},
	"frostpeak_fur_cloak": {
		"item_id": "frostpeak_fur_cloak",
		"slot": "cloak",
		"name_en": "Frostpeak Fur Cloak",
		"name_zh": "霜峰毛皮斗篷",
		"ui_label_zh": "荒野防雨斗篷",
		"aliases": [
			"霜峰毛皮斗篷",
			"荒野防雨斗篷",
			"fur_cloak",
			"frostpeak_cloak",
		],
		"catalog_entry_id": "",
		"rpg_item_id": "c2_ward_cloak_morningstar_heraldic_halfcape",
		"mount_slots": ["cloak"],
		"body_radius": 0.30,
		"fallback_dims": [0.54, 0.90, 0.11],
		"primary_color": [0.740, 0.725, 0.695, 1.0],
		"accent_color": [0.320, 0.245, 0.195, 1.0],
		"xpbd_cape_config": {
			"enabled": true,
			"kind": "cape",
			"cols": 7,
			"rows": 9,
			"width_m": 0.52,
			"length_m": 0.92,
			"safety_margin_m": 0.030,
			"weapon_scabbard_enabled": true,
			"substeps": 2,
			"solver_iters": 2,
		},
		"fp_override": {
			"cuff_secondary_tint": [0.865, 0.855, 0.825, 1.0],
			"cuff_accent_blend": 0.65,
			"sleeve_roughness_delta": 0.06,
			"wetness_gloss_bonus": 0.0,
		},
		"stats": {
			"armor_rating": 8.0,
			"stamina_regen_mult": 0.96,
			"cold_resist": 58.0,
			"rain_resist": 34.0,
			"encumbrance_kg": 3.4,
			"atk": 0,
			"def": 6,
			"mag": 2,
			"hp": 18,
			"mana": 5,
			"stamina": 4,
		},
	},
	"cloak_none": {
		"item_id": "cloak_none",
		"slot": "cloak",
		"name_en": "No Cloak",
		"name_zh": "无披风",
		"ui_label_zh": "卸下",
		"aliases": [
			"卸下",
			"无披风",
			"none",
			"unequipped",
		],
		"catalog_entry_id": "",
		"rpg_item_id": "",
		"mount_slots": [],
		"body_radius": 0.26,
		"fallback_dims": [0.0, 0.0, 0.0],
		"primary_color": [0.0, 0.0, 0.0, 0.0],
		"accent_color": [0.0, 0.0, 0.0, 0.0],
		"xpbd_cape_config": {
			"enabled": false,
		},
		"fp_override": {
			"cuff_accent_blend": 0.0,
			"sleeve_roughness_delta": 0.0,
			"wetness_gloss_bonus": 0.0,
		},
		"stats": {
			"armor_rating": 0.0,
			"stamina_regen_mult": 1.00,
			"cold_resist": 0.0,
			"rain_resist": 0.0,
			"encumbrance_kg": 0.0,
			"atk": 0,
			"def": 0,
			"mag": 0,
			"hp": 0,
			"mana": 0,
			"stamina": 0,
		},
	},
	# ------------------------------------------------------------------------
	# Bracer / Vambrace Garments (bilateral forearm_l + forearm_r 3P & 1P sync)
	# ------------------------------------------------------------------------
	"vanguard_ironclad_vambraces": {
		"item_id": "vanguard_ironclad_vambraces",
		"slot": "bracer",
		"name_en": "Vanguard Ironclad Vambraces",
		"name_zh": "先锋铁甲护腕",
		"ui_label_zh": "先锋铁甲护腕",
		"aliases": [
			"先锋铁甲护腕",
			"铁甲护腕",
			"ironclad_vambraces",
			"vanguard_vambraces",
		],
		"catalog_entry_id": "",
		"rpg_item_id": "",
		"mount_slots": ["forearm_l", "forearm_r"],
		"body_radius": 0.12,
		"fallback_dims": [0.11, 0.24, 0.11],
		"primary_color": [0.510, 0.545, 0.595, 1.0],
		"accent_color": [0.760, 0.785, 0.825, 1.0],
		"fp_override": {
			"override_vambrace": true,
			"override_trim": true,
			"vambrace_tint": [0.510, 0.545, 0.595, 1.0],
			"vambrace_roughness": 0.28,
			"vambrace_metallic": 0.88,
			"vambrace_wetness_gloss": 0.28,
			"trim_material": "iron",
			"trim_tint": [0.760, 0.785, 0.825, 1.0],
			"trim_roughness": 0.22,
			"trim_metallic": 0.94,
		},
		"stats": {
			"armor_rating": 12.0,
			"stamina_regen_mult": 0.94,
			"cold_resist": 6.0,
			"rain_resist": 12.0,
			"encumbrance_kg": 3.2,
			"atk": 2,
			"def": 9,
			"mag": 0,
			"hp": 10,
			"mana": 0,
			"stamina": 0,
		},
	},
	"artisan_stitched_leather_bracers": {
		"item_id": "artisan_stitched_leather_bracers",
		"slot": "bracer",
		"name_en": "Artisan Stitched Leather Bracers",
		"name_zh": "工匠缝线皮护腕",
		"ui_label_zh": "工匠缝线皮护腕",
		"aliases": [
			"工匠缝线皮护腕",
			"皮护腕",
			"leather_bracers",
			"adventurer_vambraces",
		],
		"catalog_entry_id": "",
		"rpg_item_id": "",
		"mount_slots": ["forearm_l", "forearm_r"],
		"body_radius": 0.10,
		"fallback_dims": [0.10, 0.22, 0.10],
		"primary_color": [0.424, 0.243, 0.137, 1.0],
		"accent_color": [0.831, 0.643, 0.243, 1.0],
		"fp_override": {
			"override_vambrace": true,
			"override_trim": true,
			"vambrace_tint": [0.424, 0.243, 0.137, 1.0],
			"vambrace_roughness": 0.70,
			"vambrace_metallic": 0.04,
			"vambrace_wetness_gloss": 0.15,
			"trim_material": "brass",
			"trim_tint": [0.831, 0.643, 0.243, 1.0],
			"trim_roughness": 0.28,
			"trim_metallic": 0.86,
		},
		"stats": {
			"armor_rating": 5.0,
			"stamina_regen_mult": 1.02,
			"cold_resist": 5.0,
			"rain_resist": 8.0,
			"encumbrance_kg": 1.1,
			"atk": 1,
			"def": 4,
			"mag": 0,
			"hp": 5,
			"mana": 0,
			"stamina": 6,
		},
	},
	"mariner_waxed_cuff_bracers": {
		"item_id": "mariner_waxed_cuff_bracers",
		"slot": "bracer",
		"name_en": "Mariner Waxed Cuff Bracers",
		"name_zh": "海员蜡封防水护腕",
		"ui_label_zh": "海员蜡封防水护腕",
		"aliases": [
			"海员蜡封防水护腕",
			"防水护腕",
			"oilskin_bracers",
		],
		"catalog_entry_id": "",
		"rpg_item_id": "",
		"mount_slots": ["forearm_l", "forearm_r"],
		"body_radius": 0.10,
		"fallback_dims": [0.10, 0.23, 0.10],
		"primary_color": [0.215, 0.155, 0.115, 1.0],
		"accent_color": [0.755, 0.560, 0.265, 1.0],
		"fp_override": {
			"override_vambrace": true,
			"override_trim": true,
			"vambrace_tint": [0.215, 0.155, 0.115, 1.0],
			"vambrace_roughness": 0.40,
			"vambrace_metallic": 0.06,
			"vambrace_wetness_gloss": 0.74,
			"trim_material": "copper",
			"trim_tint": [0.755, 0.560, 0.265, 1.0],
			"trim_roughness": 0.34,
			"trim_metallic": 0.84,
		},
		"stats": {
			"armor_rating": 4.5,
			"stamina_regen_mult": 1.03,
			"cold_resist": 10.0,
			"rain_resist": 25.0,
			"encumbrance_kg": 0.9,
			"atk": 0,
			"def": 3,
			"mag": 1,
			"hp": 4,
			"mana": 4,
			"stamina": 6,
		},
	},
	"linen_wrist_wraps": {
		"item_id": "linen_wrist_wraps",
		"slot": "bracer",
		"name_en": "Linen Wrist Wraps",
		"name_zh": "素麻缠腕",
		"ui_label_zh": "素麻缠腕",
		"aliases": [
			"素麻缠腕",
			"bare_wrists",
			"bracer_none",
		],
		"catalog_entry_id": "",
		"rpg_item_id": "",
		"mount_slots": ["forearm_l", "forearm_r"],
		"body_radius": 0.09,
		"fallback_dims": [0.092, 0.16, 0.092],
		"primary_color": [0.815, 0.765, 0.675, 1.0],
		"accent_color": [0.560, 0.465, 0.350, 1.0],
		"fp_override": {
			"override_vambrace": true,
			"override_trim": true,
			"vambrace_tint": [0.815, 0.765, 0.675, 1.0],
			"vambrace_roughness": 0.90,
			"vambrace_metallic": 0.00,
			"vambrace_wetness_gloss": 0.02,
			"trim_material": "twine",
			"trim_tint": [0.560, 0.465, 0.350, 1.0],
			"trim_roughness": 0.82,
			"trim_metallic": 0.04,
		},
		"stats": {
			"armor_rating": 1.0,
			"stamina_regen_mult": 1.06,
			"cold_resist": 2.0,
			"rain_resist": 2.0,
			"encumbrance_kg": 0.2,
			"atk": 0,
			"def": 1,
			"mag": 0,
			"hp": 0,
			"mana": 2,
			"stamina": 8,
		},
	},
	"bracer_auto": {
		"item_id": "bracer_auto",
		"slot": "bracer",
		"name_en": "Paired Outfit Bracers",
		"name_zh": "随上装配对护腕",
		"ui_label_zh": "随上装配对",
		"aliases": [
			"auto",
			"随上装配对",
			"随上装配对护腕",
		],
		"catalog_entry_id": "",
		"rpg_item_id": "",
		"mount_slots": [],
		"body_radius": 0.10,
		"fallback_dims": [0.0, 0.0, 0.0],
		"primary_color": [0.0, 0.0, 0.0, 0.0],
		"accent_color": [0.0, 0.0, 0.0, 0.0],
		"fp_override": {
			"override_vambrace": false,
			"override_trim": false,
		},
		"stats": {
			"armor_rating": 0.0,
			"stamina_regen_mult": 1.00,
			"cold_resist": 0.0,
			"rain_resist": 0.0,
			"encumbrance_kg": 0.0,
			"atk": 0,
			"def": 0,
			"mag": 0,
			"hp": 0,
			"mana": 0,
			"stamina": 0,
		},
	},
	# ------------------------------------------------------------------------
	# Hand / Glove Garments (Modular 0.004m 1P Toggleable Overlay + 3P Mounts)
	# ------------------------------------------------------------------------
	"glove_none": {
		"item_id": "glove_none",
		"slot": "glove",
		"glove_style": "none",
		"name_en": "Bare Hands",
		"name_zh": "裸手无套",
		"ui_label_zh": "无手套",
		"aliases": [
			"none",
			"bare",
			"off",
			"bare_hands",
			"unequipped_glove",
			"无手套",
			"裸手",
			"卸下手套",
		],
		"catalog_entry_id": "",
		"rpg_item_id": "",
		"mount_slots": [],
		"body_radius": 0.06,
		"fallback_dims": [0.0, 0.0, 0.0],
		"primary_color": [0.0, 0.0, 0.0, 0.0],
		"accent_color": [0.0, 0.0, 0.0, 0.0],
		"fp_override": {
			"glove_style": "none",
		},
		"stats": {
			"armor_rating": 0.0,
			"stamina_regen_mult": 1.00,
			"cold_resist": 0.0,
			"rain_resist": 0.0,
			"encumbrance_kg": 0.0,
			"atk": 0,
			"def": 0,
			"mag": 0,
			"hp": 0,
			"mana": 0,
			"stamina": 0,
		},
	},
	"ranger_half_finger_gloves": {
		"item_id": "ranger_half_finger_gloves",
		"slot": "glove",
		"glove_style": "half_finger",
		"name_en": "Smoked-Leather Half-Finger Gloves",
		"name_zh": "游侠烟褐半指皮套",
		"ui_label_zh": "烟褐半指皮套",
		"aliases": [
			"half_finger",
			"half-finger",
			"half_finger_gloves",
			"fingerless_gloves",
			"scout_gloves",
			"半指手套",
			"半指皮革手套",
			"烟褐半指皮套",
			"游侠半指手套",
		],
		"catalog_entry_id": "",
		"rpg_item_id": "",
		"mount_slots": ["glove_l", "glove_r"],
		"body_radius": 0.065,
		"fallback_dims": [0.085, 0.11, 0.055],
		"primary_color": [0.176, 0.157, 0.169, 1.0],
		"accent_color": [0.659, 0.486, 0.259, 1.0],
		"fp_override": {
			"glove_style": "half_finger",
		},
		"stats": {
			"armor_rating": 3.0,
			"stamina_regen_mult": 1.02,
			"cold_resist": 4.0,
			"rain_resist": 6.0,
			"encumbrance_kg": 0.35,
			"atk": 2,
			"def": 2,
			"mag": 0,
			"hp": 2,
			"mana": 0,
			"stamina": 4,
		},
	},
	"artisan_half_finger_gloves": {
		"item_id": "artisan_half_finger_gloves",
		"slot": "glove",
		"glove_style": "half_finger",
		"name_en": "Artisan Work Half-Finger Gloves",
		"name_zh": "工匠半指护手",
		"ui_label_zh": "工匠半指护手",
		"aliases": [
			"artisan_gloves",
			"work_gloves",
			"工匠半指手套",
			"工匠护手",
		],
		"catalog_entry_id": "",
		"rpg_item_id": "",
		"mount_slots": ["glove_l", "glove_r"],
		"body_radius": 0.066,
		"fallback_dims": [0.088, 0.115, 0.058],
		"primary_color": [0.220, 0.180, 0.165, 1.0],
		"accent_color": [0.785, 0.465, 0.260, 1.0],
		"fp_override": {
			"glove_style": "half_finger",
		},
		"stats": {
			"armor_rating": 3.5,
			"stamina_regen_mult": 1.01,
			"cold_resist": 5.0,
			"rain_resist": 8.0,
			"encumbrance_kg": 0.45,
			"atk": 1,
			"def": 3,
			"mag": 0,
			"hp": 4,
			"mana": 0,
			"stamina": 4,
		},
	},
	"knight_full_leather_gloves": {
		"item_id": "knight_full_leather_gloves",
		"slot": "glove",
		"glove_style": "full_leather",
		"name_en": "Smoked-Espresso Full Leather Gloves",
		"name_zh": "骑士全指油皮手套",
		"ui_label_zh": "全指油皮手套",
		"aliases": [
			"full_leather",
			"full-leather",
			"full_leather_gloves",
			"leather_gloves",
			"knight_gloves",
			"全指手套",
			"全指皮革手套",
			"骑士全指皮套",
			"全指油皮手套",
		],
		"catalog_entry_id": "",
		"rpg_item_id": "",
		"mount_slots": ["glove_l", "glove_r"],
		"body_radius": 0.068,
		"fallback_dims": [0.090, 0.14, 0.060],
		"primary_color": [0.165, 0.145, 0.160, 1.0],
		"accent_color": [0.965, 0.847, 0.471, 1.0],
		"fp_override": {
			"glove_style": "full_leather",
		},
		"stats": {
			"armor_rating": 6.0,
			"stamina_regen_mult": 0.99,
			"cold_resist": 10.0,
			"rain_resist": 14.0,
			"encumbrance_kg": 0.75,
			"atk": 1,
			"def": 5,
			"mag": 0,
			"hp": 6,
			"mana": 0,
			"stamina": 2,
		},
	},
	"vanguard_armored_gauntlets": {
		"item_id": "vanguard_armored_gauntlets",
		"slot": "glove",
		"glove_style": "full_leather",
		"name_en": "Vanguard Armored Leather Gauntlets",
		"name_zh": "先锋精铁护手",
		"ui_label_zh": "先锋精铁护手",
		"aliases": [
			"vanguard_gloves",
			"vanguard_gauntlets",
			"iron_gauntlets",
			"先锋护手",
			"骑士护手",
		],
		"catalog_entry_id": "",
		"rpg_item_id": "",
		"mount_slots": ["glove_l", "glove_r"],
		"body_radius": 0.072,
		"fallback_dims": [0.096, 0.15, 0.066],
		"primary_color": [0.245, 0.255, 0.285, 1.0],
		"accent_color": [0.760, 0.785, 0.825, 1.0],
		"fp_override": {
			"glove_style": "full_leather",
		},
		"stats": {
			"armor_rating": 9.0,
			"stamina_regen_mult": 0.97,
			"cold_resist": 8.0,
			"rain_resist": 12.0,
			"encumbrance_kg": 1.40,
			"atk": 2,
			"def": 7,
			"mag": 0,
			"hp": 8,
			"mana": 0,
			"stamina": 0,
		},
	},
	# ------------------------------------------------------------------------
	# WP-AC19 / WP-AC24 Steppe Nomad Plan A (Classic Deel) & Plan B (Falconer)
	# ------------------------------------------------------------------------
	"steppe_deel_coat_a": {
		"item_id": "steppe_deel_coat_a",
		"slot": "torso",
		"plan_id": "steppe_deel_a",
		"cuff_style": "deel_embroidered_cuff",
		"name_en": "Golden Tent Overlapping Deel Coat",
		"name_zh": "金帐斜襟游牧长袍",
		"ui_label_zh": "金帐游牧长袍",
		"aliases": [
			"steppe_deel_outer",
			"steppe_deel_inner",
			"steppe_deel_a",
			"金帐斜襟游牧长袍",
			"经典金帐游牧袍",
		],
		"catalog_entry_id": "steppe_deel_coat_a",
		"rpg_item_id": "",
		"mount_slots": ["torso"],
		"body_radius": 0.28,
		"fallback_dims": [0.49, 0.62, 0.30],
		"primary_color": [0.149, 0.275, 0.400, 1.0],
		"accent_color": [0.863, 0.659, 0.275, 1.0],
		"fp_override": {
			"cuff_style": "deel_embroidered_cuff",
			"sleeve_primary_tint": [0.149, 0.275, 0.400, 1.0],
			"sleeve_secondary_tint": [0.608, 0.173, 0.149, 1.0],
			"sleeve_roughness": 0.84,
			"sleeve_metallic": 0.02,
			"trim_material": "brass",
			"trim_tint": [0.863, 0.659, 0.275, 1.0],
			"trim_roughness": 0.28,
			"trim_metallic": 0.88,
			"vambrace_tint": [0.227, 0.141, 0.090, 1.0],
			"vambrace_roughness": 0.70,
			"vambrace_metallic": 0.04,
			"vambrace_wetness_gloss": 0.14,
		},
		"stats": {
			"armor_rating": 15.0,
			"stamina_regen_mult": 1.02,
			"cold_resist": 32.0,
			"rain_resist": 18.0,
			"encumbrance_kg": 4.4,
			"atk": 1,
			"def": 8,
			"mag": 4,
			"hp": 14,
			"mana": 10,
			"stamina": 10,
		},
	},
	"steppe_deel_quiver_a": {
		"item_id": "steppe_deel_quiver_a",
		"slot": "cloak",
		"plan_id": "steppe_deel_a",
		"name_en": "Back-Slung Nomad Quiver and Baldric",
		"name_zh": "斜挂游牧皮箭囊",
		"ui_label_zh": "游牧皮箭囊",
		"aliases": [
			"steppe_deel_accessories",
			"斜挂游牧皮箭囊",
		],
		"catalog_entry_id": "steppe_deel_quiver_a",
		"rpg_item_id": "",
		"mount_slots": ["cloak"],
		"body_radius": 0.27,
		"fallback_dims": [0.34, 0.64, 0.12],
		"primary_color": [0.227, 0.141, 0.090, 1.0],
		"accent_color": [0.878, 0.682, 0.294, 1.0],
		"xpbd_cape_config": {
			"enabled": false,
		},
		"fp_override": {
			"cuff_accent_blend": 0.0,
			"sleeve_roughness_delta": 0.0,
			"wetness_gloss_bonus": 0.0,
		},
		"stats": {
			"armor_rating": 3.0,
			"stamina_regen_mult": 1.02,
			"cold_resist": 6.0,
			"rain_resist": 8.0,
			"encumbrance_kg": 1.8,
			"atk": 3,
			"def": 2,
			"mag": 0,
			"hp": 4,
			"mana": 0,
			"stamina": 6,
		},
	},
	"steppe_deel_bracers_a": {
		"item_id": "steppe_deel_bracers_a",
		"slot": "bracer",
		"plan_id": "steppe_deel_a",
		"asymmetric_sides": false,
		"name_en": "Stitched Leather Archery Cuffs",
		"name_zh": "缝线皮射艺护袖",
		"ui_label_zh": "射艺皮护袖",
		"aliases": [
			"steppe_deel_cuffs",
			"缝线皮射艺护袖",
		],
		"catalog_entry_id": "steppe_deel_bracers_a",
		"rpg_item_id": "",
		"mount_slots": ["forearm_l", "forearm_r"],
		"body_radius": 0.10,
		"fallback_dims": [0.102, 0.22, 0.102],
		"primary_color": [0.227, 0.141, 0.090, 1.0],
		"accent_color": [0.878, 0.682, 0.294, 1.0],
		"side_overrides": {
			"L": {
				"role": "steppe_archery_cuff",
				"vambrace_tint": [0.227, 0.141, 0.090, 1.0],
				"vambrace_roughness": 0.68,
				"vambrace_metallic": 0.04,
				"vambrace_wetness_gloss": 0.16,
				"trim_material": "brass",
				"trim_tint": [0.878, 0.682, 0.294, 1.0],
				"trim_roughness": 0.28,
				"trim_metallic": 0.88,
				"dims": [0.102, 0.22, 0.102],
				"perch_ridge": false,
			},
			"R": {
				"role": "steppe_archery_cuff",
				"vambrace_tint": [0.227, 0.141, 0.090, 1.0],
				"vambrace_roughness": 0.68,
				"vambrace_metallic": 0.04,
				"vambrace_wetness_gloss": 0.16,
				"trim_material": "brass",
				"trim_tint": [0.878, 0.682, 0.294, 1.0],
				"trim_roughness": 0.28,
				"trim_metallic": 0.88,
				"dims": [0.102, 0.22, 0.102],
				"perch_ridge": false,
			},
		},
		"fp_override": {
			"override_vambrace": true,
			"override_trim": true,
			"vambrace_tint": [0.227, 0.141, 0.090, 1.0],
			"vambrace_roughness": 0.68,
			"vambrace_metallic": 0.04,
			"vambrace_wetness_gloss": 0.16,
			"trim_material": "brass",
			"trim_tint": [0.878, 0.682, 0.294, 1.0],
			"trim_roughness": 0.28,
			"trim_metallic": 0.88,
		},
		"stats": {
			"armor_rating": 5.5,
			"stamina_regen_mult": 1.03,
			"cold_resist": 6.0,
			"rain_resist": 10.0,
			"encumbrance_kg": 0.9,
			"atk": 2,
			"def": 4,
			"mag": 0,
			"hp": 4,
			"mana": 0,
			"stamina": 6,
		},
	},
	"steppe_falconer_brigandine_b": {
		"item_id": "steppe_falconer_brigandine_b",
		"slot": "torso",
		"plan_id": "steppe_falconer_b",
		"cuff_style": "falconer_rolled_linen",
		"name_en": "Falconer Lamellar Scout Brigandine",
		"name_zh": "猎鹰札甲游骑马甲",
		"ui_label_zh": "猎鹰游骑轻甲",
		"aliases": [
			"steppe_falconer_vest",
			"steppe_falconer_inner",
			"steppe_falconer_b",
			"猎鹰札甲游骑马甲",
			"猎鹰骑手轻甲",
		],
		"catalog_entry_id": "steppe_falconer_brigandine_b",
		"rpg_item_id": "",
		"mount_slots": ["torso"],
		"body_radius": 0.29,
		"fallback_dims": [0.50, 0.57, 0.31],
		"primary_color": [0.486, 0.263, 0.141, 1.0],
		"accent_color": [0.886, 0.694, 0.302, 1.0],
		"fp_override": {
			"cuff_style": "falconer_rolled_linen",
			"sleeve_primary_tint": [0.486, 0.263, 0.141, 1.0],
			"sleeve_secondary_tint": [0.906, 0.871, 0.796, 1.0],
			"sleeve_roughness": 0.72,
			"sleeve_metallic": 0.06,
			"trim_material": "brass",
			"trim_tint": [0.886, 0.694, 0.302, 1.0],
			"trim_roughness": 0.28,
			"trim_metallic": 0.88,
			"vambrace_tint": [0.180, 0.110, 0.071, 1.0],
			"vambrace_roughness": 0.62,
			"vambrace_metallic": 0.08,
			"vambrace_wetness_gloss": 0.22,
		},
		"stats": {
			"armor_rating": 22.0,
			"stamina_regen_mult": 1.04,
			"cold_resist": 24.0,
			"rain_resist": 22.0,
			"encumbrance_kg": 5.8,
			"atk": 4,
			"def": 12,
			"mag": 2,
			"hp": 18,
			"mana": 6,
			"stamina": 14,
		},
	},
	"steppe_falconer_cloak_b": {
		"item_id": "steppe_falconer_cloak_b",
		"slot": "cloak",
		"plan_id": "steppe_falconer_b",
		"name_en": "Wolf-Fur Mantled Asymmetric Wind Cloak",
		"name_zh": "狼毛领半幅风斗篷",
		"ui_label_zh": "狼毛风斗篷",
		"aliases": [
			"steppe_falconer_halfcape",
			"狼毛领半幅风斗篷",
		],
		"catalog_entry_id": "steppe_falconer_cloak_b",
		"rpg_item_id": "",
		"mount_slots": ["cloak"],
		"body_radius": 0.29,
		"fallback_dims": [0.44, 0.76, 0.10],
		"primary_color": [0.478, 0.153, 0.133, 1.0],
		"accent_color": [0.659, 0.616, 0.557, 1.0],
		"xpbd_cape_config": {
			"enabled": true,
			"kind": "cape",
			"cols": 8,
			"rows": 10,
			"width_m": 0.44,
			"length_m": 0.76,
			"safety_margin_m": 0.036,
			"weapon_scabbard_enabled": true,
			"substeps": 2,
			"solver_iters": 2,
		},
		"fp_override": {
			"cuff_secondary_tint": [0.659, 0.616, 0.557, 1.0],
			"cuff_accent_blend": 0.45,
			"sleeve_roughness_delta": 0.04,
			"wetness_gloss_bonus": 0.02,
		},
		"stats": {
			"armor_rating": 6.5,
			"stamina_regen_mult": 1.01,
			"cold_resist": 42.0,
			"rain_resist": 26.0,
			"encumbrance_kg": 2.4,
			"atk": 1,
			"def": 5,
			"mag": 2,
			"hp": 12,
			"mana": 6,
			"stamina": 8,
		},
	},
	"steppe_falconer_gauntlet_b": {
		"item_id": "steppe_falconer_gauntlet_b",
		"slot": "bracer",
		"plan_id": "steppe_falconer_b",
		"asymmetric_sides": true,
		"linked_glove_item_id": "steppe_falconer_half_gloves",
		"glove_style": "half_finger",
		"name_en": "Falconer Perch Gauntlet and Archer Bracer",
		"name_zh": "驯鹰栖臂护手",
		"ui_label_zh": "驯鹰不对称护臂",
		"aliases": [
			"steppe_falconer_bracers",
			"驯鹰栖臂护手",
			"猎鹰护腕",
		],
		"catalog_entry_id": "steppe_falconer_gauntlet_b",
		"rpg_item_id": "",
		"mount_slots": ["forearm_l", "forearm_r"],
		"body_radius": 0.11,
		"fallback_dims": [0.114, 0.24, 0.114],
		"primary_color": [0.486, 0.263, 0.141, 1.0],
		"accent_color": [0.886, 0.694, 0.302, 1.0],
		"side_overrides": {
			"L": {
				"role": "falconer_perch_gauntlet",
				"vambrace_tint": [0.180, 0.110, 0.071, 1.0],
				"vambrace_roughness": 0.60,
				"vambrace_metallic": 0.08,
				"vambrace_wetness_gloss": 0.24,
				"trim_material": "brass",
				"trim_tint": [0.886, 0.694, 0.302, 1.0],
				"trim_roughness": 0.26,
				"trim_metallic": 0.90,
				"dims": [0.128, 0.26, 0.128],
				"perch_ridge": true,
			},
			"R": {
				"role": "archer_bracer",
				"vambrace_tint": [0.486, 0.263, 0.141, 1.0],
				"vambrace_roughness": 0.70,
				"vambrace_metallic": 0.04,
				"vambrace_wetness_gloss": 0.14,
				"trim_material": "brass",
				"trim_tint": [0.886, 0.694, 0.302, 1.0],
				"trim_roughness": 0.30,
				"trim_metallic": 0.86,
				"dims": [0.100, 0.21, 0.100],
				"perch_ridge": false,
			},
		},
		"fp_override": {
			"override_vambrace": true,
			"override_trim": true,
			"vambrace_tint": [0.486, 0.263, 0.141, 1.0],
			"vambrace_roughness": 0.70,
			"vambrace_metallic": 0.04,
			"vambrace_wetness_gloss": 0.14,
			"trim_material": "brass",
			"trim_tint": [0.886, 0.694, 0.302, 1.0],
			"trim_roughness": 0.30,
			"trim_metallic": 0.86,
		},
		"stats": {
			"armor_rating": 7.5,
			"stamina_regen_mult": 1.01,
			"cold_resist": 8.0,
			"rain_resist": 12.0,
			"encumbrance_kg": 1.4,
			"atk": 3,
			"def": 6,
			"mag": 0,
			"hp": 6,
			"mana": 0,
			"stamina": 6,
		},
	},
	"steppe_falconer_half_gloves": {
		"item_id": "steppe_falconer_half_gloves",
		"slot": "glove",
		"plan_id": "steppe_falconer_b",
		"glove_style": "half_finger",
		"custom_glove_tint": true,
		"name_en": "Falconer Riding Half-Finger Gloves",
		"name_zh": "驯鹰半指骑行手套",
		"ui_label_zh": "驯鹰半指手套",
		"aliases": [
			"falconer_gloves",
			"驯鹰半指手套",
		],
		"catalog_entry_id": "",
		"rpg_item_id": "",
		"mount_slots": ["glove_l", "glove_r"],
		"body_radius": 0.066,
		"fallback_dims": [0.088, 0.115, 0.058],
		"primary_color": [0.180, 0.110, 0.071, 1.0],
		"accent_color": [0.886, 0.694, 0.302, 1.0],
		"fp_override": {
			"glove_style": "half_finger",
			"glove_tint": [0.180, 0.110, 0.071, 1.0],
			"glove_roughness": 0.62,
			"glove_metallic": 0.06,
		},
		"stats": {
			"armor_rating": 3.5,
			"stamina_regen_mult": 1.02,
			"cold_resist": 5.0,
			"rain_resist": 8.0,
			"encumbrance_kg": 0.4,
			"atk": 2,
			"def": 3,
			"mag": 0,
			"hp": 4,
			"mana": 0,
			"stamina": 4,
		},
	},
}

var _player_controller: Node = null
var _wearable_fitter: WearableFitter = null
var _rpg_progression: Node = null
var _hud: Node = null
var _avatar_root: Node3D = null
var _hydrator: SeedAssetHydrator = null
var _owns_hydrator: bool = true

var _attached: bool = false
var _syncing_3p: bool = false
var _syncing_rpg: bool = false
var _formal_wardrobe_handler: Callable
var _syncing_weapon: bool = false
var _environmental_wetness: float = 0.0

var _equipped_slots: Dictionary = DEFAULT_EQUIPPED_SLOTS.duplicate(true)
var _managed_3p_nodes: Dictionary = {} # slot -> Array[Node3D]
var _managed_3p_weapon_sockets: Dictionary = {} # "grip.R"|"grip.L" -> Dictionary
var _third_armory := ThirdArmory.new()
var _active_cape_sheet: Dictionary = {}
var _active_cape_config: Dictionary = {"enabled": false}
var _last_cape_audit: Dictionary = {}
var _cape_was_first_person: bool = false
var _cape_needs_pose_resnap: bool = false
var _active_fp_overrides: Dictionary = {}
var _active_stats: Dictionary = {}
var _active_glove_style: String = "none"

# WP-AC24 V2 AppearanceRecipe + CharacterLoadoutState 6-channel parity state
var _skin_override_active: bool = false
var _skin_palette_id: String = ""
var _skin_base_color: Color = DEFAULT_SKIN_BASE_COLOR
var _skin_warm_color: Color = DEFAULT_SKIN_WARM_COLOR
var _skin_shadow_color: Color = DEFAULT_SKIN_SHADOW_COLOR
var _active_appearance_recipe: Dictionary = {}
var _active_loadout_v2: Dictionary = {}
var _slot_dye_overrides: Dictionary = {} # slot -> Dictionary(primary/secondary/accent/metal/leather/fur -> hex)
var _dynamic_garment_specs: Dictionary = {} # arbitrary catalog item_id -> synthesized spec Dictionary
var _explicit_side_bracers: Dictionary = {} # "L" -> item_id, "R" -> item_id
var _weapon_state: Dictionary = {
	"mainhand_item_id": "sword",
	"mainhand_instance_id": "",
	"mainhand_weapon_class": "sword",
	"offhand_item_id": "",
	"offhand_instance_id": "",
	"offhand_weapon_class": "",
	"hand_pose": "weapon_grip",
	"grip_socket": "weapon_grip_R",
	"grip_side": "R",
}

# Cached per-instance 1P & 3P materials & normalized meshes (reused in-place -> 0 leaks!)
var _fp_wardrobe_shader: Shader = null
var _fp_shader_mats: Dictionary = {} # instance_id(MeshInstance3D) -> ShaderMaterial
var _fp_std_mats: Dictionary = {} # channel_key -> StandardMaterial3D
var _fp_skin_std_mat: StandardMaterial3D = null
var _fp_orig_materials: Dictionary = {} # instance_id(MeshInstance3D) -> Material
var _fp_orig_meshes: Dictionary = {} # instance_id(MeshInstance3D) -> Mesh
var _fp_normalized_meshes: Dictionary = {} # instance_id(MeshInstance3D) -> ArrayMesh
var _tp_orig_materials: Dictionary = {} # instance_id(MeshInstance3D) -> Material
var _tp_orig_meshes: Dictionary = {} # instance_id(MeshInstance3D) -> Mesh
var _tp_normalized_meshes: Dictionary = {} # instance_id(MeshInstance3D) -> ArrayMesh
var _tp_skin_mats: Dictionary = {} # instance_id(MeshInstance3D) -> Material
var _tp_wet_mats: Dictionary = {} # instance_id(MeshInstance3D) -> Material
var _fp_synced_mesh_count: int = 0
var _tp_synced_skin_mesh_count: int = 0
var _fp_last_sync_mode: String = "none"
var _sync_revision: int = 0

static var _skin_palette_cache: Dictionary = {}


static func clear_static_cache() -> void:
	_skin_palette_cache.clear()


func set_shared_hydrator(h: RefCounted) -> void:
	if h == _hydrator:
		if h != null:
			_owns_hydrator = false
		return
	if _hydrator != null and _owns_hydrator:
		_hydrator.clear_cache()
	if h is SeedAssetHydrator:
		_hydrator = h as SeedAssetHydrator
		_owns_hydrator = false
	else:
		_hydrator = null
		_owns_hydrator = true


func _exit_tree() -> void:
	detach_from_world()


## Clean attachment API: binds player_controller, wearable_fitter, and rpg_progression
## (with optional explicit hud, 3P avatar_root, and shared hydrator overrides; auto-discovers if omitted).
func attach_to_world(
	player_controller: Node,
	wearable_fitter: WearableFitter = null,
	rpg_progression: Node = null,
	hud: Node = null,
	avatar_root: Node3D = null,
	shared_hydrator: RefCounted = null
) -> Dictionary:
	var reuse_shared: RefCounted = shared_hydrator
	if reuse_shared == null and not _owns_hydrator and _hydrator != null:
		reuse_shared = _hydrator
	if _attached:
		detach_from_world()

	_player_controller = player_controller
	_wearable_fitter = wearable_fitter
	_rpg_progression = rpg_progression
	_hud = hud
	_avatar_root = avatar_root

	if _avatar_root == null:
		_avatar_root = _discover_avatar_root(_player_controller, _wearable_fitter)
	if _wearable_fitter == null:
		_wearable_fitter = _discover_wearable_fitter(_avatar_root, _player_controller)
	if _hud == null:
		_hud = _discover_hud(_player_controller)

	if reuse_shared != null:
		set_shared_hydrator(reuse_shared)
	if _hydrator == null:
		_hydrator = SeedAssetHydrator.new()
		_owns_hydrator = true
		_hydrator.set_lru_capacity(16)
		_hydrator.set_lru_vram_budget_mb(64.0)

	_connect_world_signals()
	_attached = true

	# Seed initial slots from rpg_progression if it already has canonical garments equipped
	_seed_initial_slots_from_rpg()
	_seed_initial_weapon_from_player()
	return sync_all(false)


func bind_hud(hud_node: Node) -> void:
	if _hud != null and is_instance_valid(_hud) and _hud.has_signal("equipment_changed"):
		if _hud.is_connected("equipment_changed", _on_hud_equipment_changed):
			_hud.disconnect("equipment_changed", _on_hud_equipment_changed)
	_hud = hud_node
	if _hud != null and is_instance_valid(_hud) and _hud.has_signal("equipment_changed"):
		if not _hud.is_connected("equipment_changed", _on_hud_equipment_changed):
			_hud.connect("equipment_changed", _on_hud_equipment_changed)
	if _attached:
		_push_stats_to_hud(false)


func bind_avatar_root(avatar_node: Node3D) -> void:
	_restore_3p_avatar_materials()
	_clear_all_managed_3p_nodes()
	_clear_all_3p_weapon_sockets()
	_avatar_root = avatar_node
	if _attached:
		_sync_all_3p_mounts()
		_sync_3p_weapon_sockets()
		_sync_3p_avatar_skin_and_wetness(_active_fp_overrides)


func detach_from_world() -> void:
	_disconnect_world_signals()
	_restore_3p_avatar_materials()
	_clear_all_managed_3p_nodes()
	_clear_all_3p_weapon_sockets()
	_restore_fp_materials()
	if _player_controller != null and is_instance_valid(_player_controller) and _player_controller.has_method("set_fp_glove_style"):
		_player_controller.call("set_fp_glove_style", "none")
	_active_glove_style = "none"
	_skin_override_active = false
	_skin_palette_id = ""
	_skin_base_color = DEFAULT_SKIN_BASE_COLOR
	_skin_warm_color = DEFAULT_SKIN_WARM_COLOR
	_skin_shadow_color = DEFAULT_SKIN_SHADOW_COLOR
	_active_appearance_recipe.clear()
	_active_loadout_v2.clear()
	_slot_dye_overrides.clear()
	_dynamic_garment_specs.clear()
	_explicit_side_bracers.clear()
	_environmental_wetness = 0.0
	_active_cape_sheet.clear()
	_active_cape_config = {"enabled": false}
	_last_cape_audit.clear()
	_fp_shader_mats.clear()
	_fp_std_mats.clear()
	_fp_skin_std_mat = null
	_fp_orig_materials.clear()
	_fp_orig_meshes.clear()
	_fp_normalized_meshes.clear()
	_tp_orig_materials.clear()
	_tp_orig_meshes.clear()
	_tp_normalized_meshes.clear()
	_tp_skin_mats.clear()
	_tp_wet_mats.clear()
	_fp_wardrobe_shader = null
	if _hydrator != null:
		if _owns_hydrator:
			_hydrator.clear_cache()
		_hydrator = null
	_owns_hydrator = true
	_player_controller = null
	_wearable_fitter = null
	_rpg_progression = null
	_hud = null
	_avatar_root = null
	_attached = false
	_fp_synced_mesh_count = 0
	_tp_synced_skin_mesh_count = 0
	_fp_last_sync_mode = "none"


func is_attached() -> bool:
	return _attached


## Resolves any canonical ID, catalog ID, English alias, or Chinese Inventory label
## to a canonical registry key in GARMENT_REGISTRY.
static func resolve_garment_id(raw_id: String, slot_hint: String = "") -> String:
	var clean: String = raw_id.strip_edges()
	var lower_clean: String = clean.to_lower()
	var norm_slot: String = _normalize_wardrobe_slot(slot_hint)

	if clean.is_empty():
		if norm_slot == "cloak":
			return "cloak_none"
		if norm_slot == "bracer":
			return "bracer_auto"
		if norm_slot == "glove":
			return "glove_none"
		return ""

	if GARMENT_REGISTRY.has(clean):
		return clean
	if GARMENT_REGISTRY.has(lower_clean):
		return lower_clean

	for key_raw: Variant in GARMENT_REGISTRY.keys():
		var key: String = str(key_raw)
		var spec: Dictionary = GARMENT_REGISTRY[key] as Dictionary
		if not norm_slot.is_empty() and str(spec.get("slot", "")) != norm_slot:
			continue
		if str(spec.get("name_en", "")).to_lower() == lower_clean:
			return key
		if str(spec.get("name_zh", "")) == clean or str(spec.get("ui_label_zh", "")) == clean:
			return key
		if str(spec.get("catalog_entry_id", "")).to_lower() == lower_clean and not lower_clean.is_empty():
			return key
		var aliases: Array = spec.get("aliases", []) as Array
		for al_raw: Variant in aliases:
			var al: String = str(al_raw)
			if al == clean or al.to_lower() == lower_clean:
				return key

	# Retry across all slots if slot_hint didn't match directly
	if not norm_slot.is_empty():
		return resolve_garment_id(raw_id, "")
	return ""


static func get_registry_ids(slot_filter: String = "") -> Array[String]:
	var out: Array[String] = []
	var norm_slot: String = _normalize_wardrobe_slot(slot_filter)
	for key_raw: Variant in GARMENT_REGISTRY.keys():
		var key: String = str(key_raw)
		var spec: Dictionary = GARMENT_REGISTRY[key] as Dictionary
		if norm_slot.is_empty() or str(spec.get("slot", "")) == norm_slot:
			out.append(key)
	out.sort()
	return out


static func get_garment_spec(item_id: String) -> Dictionary:
	var resolved: String = resolve_garment_id(item_id)
	if resolved.is_empty() or not GARMENT_REGISTRY.has(resolved):
		return {}
	return (GARMENT_REGISTRY[resolved] as Dictionary).duplicate(true)


func set_formal_wardrobe_handler(handler: Callable) -> void:
	_formal_wardrobe_handler = handler


func get_formal_inventory_profile() -> Dictionary:
	if not _formal_wardrobe_handler.is_valid():
		return {}
	return _formal_wardrobe_handler.call({"op": "profile"})


func transfer_formal_garment(action: Dictionary) -> Dictionary:
	if not _formal_wardrobe_handler.is_valid():
		return {"ok": false, "reason": "missing_formal_wardrobe_handler"}
	return _formal_wardrobe_handler.call({
		"op": action.get("kind", ""),
		"asset_id": action.get("item_id", ""),
		"host_slot": action.get("slot", ""),
	})


## Equips a garment by canonical ID, catalog ID, English name, or [I] Inventory Chinese label.
func equip_garment(item_id: String, slot_override: String = "", emit_toast: bool = true) -> Dictionary:
	var asset_id := item_id.strip_edges()
	if Wardrobe.has_item(asset_id):
		var slot_names := {
			"head": "headwear_hat", "face": "face_accessory", "torso": "upper_outfit",
			"legs": "lower_outfit", "waist": "waist_ornament", "boots": "footwear_shoes",
			"cloak": "cloak_backpiece", "glove": "gloves", "gloves": "gloves",
		}
		if Wardrobe.is_v7_cgrip_glove(asset_id):
			_equipped_slots["glove"] = asset_id
			var g_spec: Dictionary = Wardrobe.V7_CGRIP_GLOVE_CATALOG.get(asset_id, {}) as Dictionary
			var g_tier: String = "half_finger" if bool(g_spec.get("fingerless", false)) else "full_leather"
			_active_glove_style = g_tier
			if not _dynamic_garment_specs.has(asset_id):
				var p_col := Color.from_string(str(g_spec.get("primary", "#6b472b")), Color("#6b472b"))
				var s_col := Color.from_string(str(g_spec.get("secondary", "#402a1a")), Color("#402a1a"))
				_dynamic_garment_specs[asset_id] = {
					"id": asset_id,
					"slot": "glove",
					"name_en": asset_id,
					"name_zh": str(g_spec.get("name_zh", asset_id)),
					"glove_style": g_tier,
					"mount_slots": ["glove_l", "glove_r"],
					"primary_color": [p_col.r, p_col.g, p_col.b, 1.0],
					"accent_color": [s_col.r, s_col.g, s_col.b, 1.0],
					"roughness": float(g_spec.get("roughness", 0.65)),
					"metallic": float(g_spec.get("metallic", 0.08)),
					"v7_cgrip_glove": true,
					"v7_style_id": V7_STYLE_ID,
				}
			var g_snap: Dictionary = sync_all(emit_toast)
			outfit_item_equipped.emit("glove", asset_id, g_snap)
			return {
				"ok": true,
				"slot": "glove",
				"item_id": asset_id,
				"name_zh": str(g_spec.get("name_zh", asset_id)),
				"v7_cgrip_glove": true,
				"style_id": V7_STYLE_ID,
				"glove_style": _active_glove_style,
				"snapshot": g_snap,
			}
		return transfer_formal_garment({"kind": "equip", "item_id": asset_id, "slot": slot_names.get(slot_override, slot_override)})
	var resolved_id: String = _resolve_garment_id_instance(item_id, slot_override)
	if resolved_id.is_empty():
		return {"ok": false, "reason": "unknown_garment", "requested": item_id}

	var spec: Dictionary = _lookup_garment_spec(resolved_id)
	if spec.is_empty():
		return {"ok": false, "reason": "unknown_garment", "requested": item_id}
	var slot: String = str(spec.get("slot", "torso"))
	_equipped_slots[slot] = resolved_id
	if slot == "bracer":
		_explicit_side_bracers.clear()
		var linked_glove: String = str(spec.get("linked_glove_item_id", "")).strip_edges()
		if not linked_glove.is_empty() and str(_equipped_slots.get("glove", "glove_none")) == "glove_none":
			_equipped_slots["glove"] = linked_glove

	var snap: Dictionary = sync_all(emit_toast)
	outfit_item_equipped.emit(slot, resolved_id, snap)
	return {
		"ok": true,
		"slot": slot,
		"item_id": resolved_id,
		"name_en": str(spec.get("name_en", resolved_id)),
		"name_zh": str(spec.get("name_zh", resolved_id)),
		"snapshot": snap,
	}


func equip_item(slot: String, item_id: String, emit_toast: bool = true) -> Dictionary:
	return equip_garment(item_id, slot, emit_toast)


func unequip_slot(slot: String, emit_toast: bool = false) -> Dictionary:
	var norm_slot: String = _normalize_wardrobe_slot(slot)
	match norm_slot:
		"cloak":
			return equip_garment("cloak_none", "cloak", emit_toast)
		"bracer":
			_explicit_side_bracers.clear()
			return equip_garment("bracer_auto", "bracer", emit_toast)
		"glove":
			return equip_garment("glove_none", "glove", emit_toast)
		"torso":
			return equip_garment("bare_traveler_linen", "torso", emit_toast)
		_:
			return {"ok": false, "reason": "unsupported_slot", "slot": slot}


## Clean modular 1P/3P glove equipment slot API:
## Accepts "none" (bare) | "half_finger" | "full_leather" and automatically syncs
## the equipped glove garment slot, 3P hand mounts, 1P conformal overlay visibility,
## equipment stats, and F5/F9 persistence with zero mesh rebuilds.
func set_glove_style(style: String, emit_toast: bool = false) -> Dictionary:
	var norm_style: String = _normalize_glove_style(style)
	if norm_style.is_empty():
		return {
			"ok": false,
			"reason": "invalid_glove_style",
			"requested": style,
			"glove_style": _active_glove_style,
		}
	var current_id: String = str(_equipped_slots.get("glove", "glove_none"))
	var current_spec: Dictionary = _lookup_garment_spec(current_id)
	var target_id: String = current_id
	if str(current_spec.get("glove_style", "none")) != norm_style:
		match norm_style:
			"none":
				target_id = "glove_none"
			"half_finger":
				target_id = "ranger_half_finger_gloves"
			"full_leather":
				target_id = "knight_full_leather_gloves"

	var eq_res: Dictionary = equip_garment(target_id, "glove", emit_toast)
	eq_res["glove_style"] = _active_glove_style
	return eq_res


func get_glove_style() -> String:
	return _active_glove_style


func unequip_gloves(emit_toast: bool = false) -> Dictionary:
	return set_glove_style("none", emit_toast)


## Maps any arbitrary glove garment ID or v2 GarmentDescriptor to one of the 3
## canonical 1P glove tiers ("none" | "half_finger" | "full_leather").
static func infer_glove_tier_for_garment(item_id: String, descriptor: Dictionary = {}) -> String:
	for k_field: String in ["gloveStyle", "glove_style", "gloveTier", "glove_tier"]:
		if descriptor.has(k_field):
			var norm_d: String = _normalize_glove_style(str(descriptor[k_field]))
			if not norm_d.is_empty():
				return norm_d
	var resolved: String = resolve_garment_id(item_id, "glove")
	if not resolved.is_empty() and GARMENT_REGISTRY.has(resolved):
		var reg_spec: Dictionary = GARMENT_REGISTRY[resolved] as Dictionary
		var reg_style: String = str(reg_spec.get("glove_style", ""))
		if not reg_style.is_empty():
			return reg_style
	var low: String = item_id.strip_edges().to_lower()
	if low.is_empty() or low in ["none", "bare", "glove_none", "unequipped", "off"]:
		return "none"
	if low.contains("half") or low.contains("fingerless") or low.contains("archer") or low.contains("ranger") or low.contains("scout") or low.contains("falconer") or low.contains("artisan") or low.contains("mitt") or low.contains("wrap"):
		return "half_finger"
	if low.contains("full") or low.contains("gauntlet") or low.contains("knight") or low.contains("vanguard") or low.contains("plate") or low.contains("iron") or low.contains("leather") or low.contains("glove"):
		return "full_leather"
	return "full_leather"


static func _normalize_glove_style(raw_style: String) -> String:
	var k: String = raw_style.strip_edges().to_lower()
	match k:
		"", "none", "bare", "off", "unequipped":
			return "none"
		"half_finger", "half-finger", "half", "fingerless", "on_a", "on-a":
			return "half_finger"
		"full_leather", "full-leather", "full", "leather", "gauntlet", "on_b", "on-b":
			return "full_leather"
		_:
			return ""


func equip_outfit_preset(preset_id: String, emit_toast: bool = true) -> Dictionary:
	var key: String = preset_id.strip_edges().to_lower()
	if not OUTFIT_PRESETS.has(key):
		return {"ok": false, "reason": "unknown_preset", "preset_id": preset_id}
	var preset: Dictionary = OUTFIT_PRESETS[key] as Dictionary
	_explicit_side_bracers.clear()
	for slot: String in VALID_SLOTS:
		if preset.has(slot):
			var resolved: String = _resolve_garment_id_instance(str(preset[slot]), slot)
			if not resolved.is_empty():
				_equipped_slots[slot] = resolved
	var snap: Dictionary = sync_all(emit_toast)
	return {"ok": true, "preset_id": key, "snapshot": snap}


# ============================================================================
# WP-AC24 V2 6-Channel 1P/3P Parity APIs
# (Skin, Sleeve/Cuff + Dye, Bracer L/R, Glove + Dye, Equipment Instance, Wetness)
# ============================================================================

static func _ensure_skin_palettes_loaded() -> void:
	if not _skin_palette_cache.is_empty():
		return
	for pid_raw: Variant in FALLBACK_SKIN_PALETTES.keys():
		_skin_palette_cache[str(pid_raw)] = (FALLBACK_SKIN_PALETTES[pid_raw] as Dictionary).duplicate(true)
	var candidate_paths: Array[String] = [
		ProjectSettings.globalize_path("res://").get_base_dir().path_join("data/characters/palette_sets.json"),
		ProjectSettings.globalize_path("res://").path_join("../data/characters/palette_sets.json"),
		"data/characters/palette_sets.json",
	]
	for p: String in candidate_paths:
		if FileAccess.file_exists(p):
			var raw: String = FileAccess.get_file_as_string(p)
			var parsed: Variant = JSON.parse_string(raw)
			if parsed is Dictionary:
				var palettes_raw: Variant = (parsed as Dictionary).get("skinPalettes", null)
				if palettes_raw is Array:
					for entry_raw: Variant in (palettes_raw as Array):
						if entry_raw is Dictionary:
							var ed: Dictionary = entry_raw as Dictionary
							var eid: String = str(ed.get("id", "")).strip_edges()
							if not eid.is_empty():
								_skin_palette_cache[eid] = {
									"skinBase": str(ed.get("skinBase", "#dca47d")),
									"skinWarm": str(ed.get("skinWarm", "#cb8f69")),
									"skinShadow": str(ed.get("skinShadow", "#9c6244")),
								}
			break


static func resolve_skin_palette_entry(palette_id: String) -> Dictionary:
	_ensure_skin_palettes_loaded()
	var clean: String = palette_id.strip_edges()
	if _skin_palette_cache.has(clean):
		return (_skin_palette_cache[clean] as Dictionary).duplicate(true)
	return {}


## Channel 1: Applies custom creator or racial preset skin_living RGB + linear tint
## identically to 1P hands/forearms and 3P head/hands/body meshes.
func set_skin_tone(skin_input: Variant, warm_override: Variant = null, shadow_override: Variant = null) -> Dictionary:
	_ensure_skin_palettes_loaded()
	var resolved_palette_id: String = ""
	var base_col: Color = _skin_base_color
	var warm_col: Color = _skin_warm_color
	var shadow_col: Color = _skin_shadow_color

	if skin_input is Color:
		base_col = skin_input as Color
		warm_col = base_col.darkened(0.10)
		shadow_col = base_col.darkened(0.28)
	elif skin_input is Array:
		base_col = _arr_to_color(skin_input, DEFAULT_SKIN_BASE_COLOR)
		warm_col = base_col.darkened(0.10)
		shadow_col = base_col.darkened(0.28)
	elif skin_input is String:
		var raw_s: String = (skin_input as String).strip_edges()
		if raw_s.is_empty():
			return clear_skin_tone_override()
		if _skin_palette_cache.has(raw_s):
			resolved_palette_id = raw_s
			var pal: Dictionary = _skin_palette_cache[raw_s] as Dictionary
			base_col = _parse_hex_or_color(pal.get("skinBase", "#dca47d"), DEFAULT_SKIN_BASE_COLOR)
			warm_col = _parse_hex_or_color(pal.get("skinWarm", "#cb8f69"), base_col.darkened(0.10))
			shadow_col = _parse_hex_or_color(pal.get("skinShadow", "#9c6244"), base_col.darkened(0.28))
		elif raw_s.begins_with("#") or raw_s.length() == 6:
			base_col = _parse_hex_or_color(raw_s, DEFAULT_SKIN_BASE_COLOR)
			warm_col = base_col.darkened(0.10)
			shadow_col = base_col.darkened(0.28)
		else:
			return {"ok": false, "reason": "unknown_skin_palette_or_hex", "requested": raw_s}
	else:
		return {"ok": false, "reason": "invalid_skin_input"}

	if warm_override != null:
		warm_col = _parse_hex_or_color(warm_override, warm_col)
	if shadow_override != null:
		shadow_col = _parse_hex_or_color(shadow_override, shadow_col)

	_skin_override_active = true
	_skin_palette_id = resolved_palette_id
	_skin_base_color = Color(base_col.r, base_col.g, base_col.b, 1.0)
	_skin_warm_color = Color(warm_col.r, warm_col.g, warm_col.b, 1.0)
	_skin_shadow_color = Color(shadow_col.r, shadow_col.g, shadow_col.b, 1.0)

	_active_fp_overrides = compute_effective_fp_overrides()
	_apply_fp_material_overrides(_active_fp_overrides)
	_sync_3p_avatar_skin_and_wetness(_active_fp_overrides)
	var st: Dictionary = get_skin_tone_state()
	appearance_skin_synced.emit(st)
	fp_material_overrides_applied.emit(_active_fp_overrides.duplicate(true))
	return st


func clear_skin_tone_override() -> Dictionary:
	_skin_override_active = false
	_skin_palette_id = ""
	_skin_base_color = DEFAULT_SKIN_BASE_COLOR
	_skin_warm_color = DEFAULT_SKIN_WARM_COLOR
	_skin_shadow_color = DEFAULT_SKIN_SHADOW_COLOR
	_active_fp_overrides = compute_effective_fp_overrides()
	_apply_fp_material_overrides(_active_fp_overrides)
	_sync_3p_avatar_skin_and_wetness(_active_fp_overrides)
	var st: Dictionary = get_skin_tone_state()
	appearance_skin_synced.emit(st)
	return st


func get_skin_tone_state() -> Dictionary:
	var eff_wet: Dictionary = _compute_wet_surface_params(_skin_base_color, 0.60, 0.0, 0.0, _environmental_wetness, false)
	var eff_col: Color = eff_wet["albedo"] as Color
	var dry_lin: Color = _skin_base_color.srgb_to_linear()
	var eff_lin: Color = eff_col.srgb_to_linear()
	return {
		"ok": true,
		"override_active": _skin_override_active,
		"palette_id": _skin_palette_id,
		"semantic_mat_id": 32,
		"skin_hex": "#" + _skin_base_color.to_html(false),
		"skin_srgb": _color_to_arr(_skin_base_color),
		"skin_linear": _color_to_arr(dry_lin),
		"skin_warm_hex": "#" + _skin_warm_color.to_html(false),
		"skin_shadow_hex": "#" + _skin_shadow_color.to_html(false),
		"wetness_01": snappedf(_environmental_wetness, 0.001),
		"effective_skin_hex": "#" + eff_col.to_html(false),
		"effective_skin_srgb": _color_to_arr(eff_col),
		"effective_skin_linear": _color_to_arr(eff_lin),
		"effective_skin_roughness": snappedf(float(eff_wet["roughness"]), 0.001),
		"effective_skin_clearcoat": snappedf(float(eff_wet["clearcoat"]), 0.001),
		"synced_3p_skin_meshes": _tp_synced_skin_mesh_count,
	}


## Reads a v2 AppearanceRecipe (camelCase or snake_case) and syncs skin tone,
## height eye-scale, and per-instance appearance metadata across 1P & 3P.
func apply_appearance_recipe_v2(recipe: Dictionary, emit_toast: bool = false) -> Dictionary:
	if recipe.is_empty():
		return {"ok": false, "reason": "empty_appearance_recipe"}
	_active_appearance_recipe = recipe.duplicate(true)

	# 1. Resolve skin tone: explicit paletteChannels > skinToneHex > paletteIds.skin
	var skin_hex: String = str(recipe.get("skinToneHex", recipe.get("skin_tone_hex", ""))).strip_edges()
	var skin_pal_id: String = ""
	var warm_val: Variant = null
	var shadow_val: Variant = null

	var pal_ids_raw: Variant = recipe.get("paletteIds", recipe.get("palette", null))
	if pal_ids_raw is Dictionary:
		skin_pal_id = str((pal_ids_raw as Dictionary).get("skin", "")).strip_edges()
	if skin_pal_id.is_empty():
		skin_pal_id = str(recipe.get("skinPaletteId", recipe.get("skin_palette_id", ""))).strip_edges()

	var pal_ch_raw: Variant = recipe.get("paletteChannels", recipe.get("palette_channels", null))
	if pal_ch_raw is Dictionary:
		var pch: Dictionary = pal_ch_raw as Dictionary
		if pch.has("skin_base") and not str(pch["skin_base"]).strip_edges().is_empty():
			skin_hex = str(pch["skin_base"]).strip_edges()
		if pch.has("skin_warm") and not str(pch["skin_warm"]).strip_edges().is_empty():
			warm_val = str(pch["skin_warm"]).strip_edges()
		if pch.has("skin_shadow") and not str(pch["skin_shadow"]).strip_edges().is_empty():
			shadow_val = str(pch["skin_shadow"]).strip_edges()

	if not skin_hex.is_empty():
		var sres: Dictionary = set_skin_tone(skin_hex, warm_val, shadow_val)
		if not skin_pal_id.is_empty():
			_skin_palette_id = skin_pal_id
			sres["palette_id"] = skin_pal_id
	elif not skin_pal_id.is_empty():
		set_skin_tone(skin_pal_id, warm_val, shadow_val)

	# 2. Optional stature eye-height alignment from v2 bodyProfile / heightScale
	var h_scale: float = float(recipe.get("heightScale", recipe.get("height_scale", 0.0)))
	if h_scale <= 0.0:
		var bp_raw: Variant = recipe.get("bodyProfile", recipe.get("body", null))
		if bp_raw is Dictionary and (bp_raw as Dictionary).has("heightPermille"):
			h_scale = float((bp_raw as Dictionary)["heightPermille"]) / 1000.0
	if h_scale >= 0.72 and h_scale <= 1.25 and _player_controller != null and is_instance_valid(_player_controller):
		if _player_controller.has_method("set_avatar_eye_height_scale"):
			_player_controller.call("set_avatar_eye_height_scale", clampf(h_scale, 0.72, 1.18))

	var snap: Dictionary = sync_all(emit_toast)
	return {
		"ok": true,
		"skin": get_skin_tone_state(),
		"snapshot": snap,
	}


## Sets per-instance dye palette for a wardrobe slot ("torso"|"cloak"|"bracer"|"bracer_l"|"bracer_r"|"glove").
func set_slot_dye_palette(slot: String, dye_palette: Dictionary) -> Dictionary:
	var norm_slot: String = _normalize_dye_slot(slot)
	if norm_slot.is_empty():
		return {"ok": false, "reason": "unsupported_dye_slot", "slot": slot}
	var resolved: Dictionary = _resolve_dye_dictionary(dye_palette)
	if resolved.is_empty():
		_slot_dye_overrides.erase(norm_slot)
	else:
		_slot_dye_overrides[norm_slot] = resolved
	var snap: Dictionary = sync_all(false)
	return {
		"ok": true,
		"slot": norm_slot,
		"dye": resolved.duplicate(true),
		"snapshot": snap,
	}


func clear_slot_dye_palette(slot: String = "") -> Dictionary:
	if slot.strip_edges().is_empty():
		_slot_dye_overrides.clear()
	else:
		var norm_slot: String = _normalize_dye_slot(slot)
		if not norm_slot.is_empty():
			_slot_dye_overrides.erase(norm_slot)
	var snap: Dictionary = sync_all(false)
	return {"ok": true, "snapshot": snap}


## Consumes v2 EquipmentLoadout (inventorySlots + wornLayers.L1..L4 + dyeChannels) and
## optional AppearanceRecipe + catalog descriptors, syncing ALL 6 1P/3P channels atomically.
func apply_character_loadout_v2(
	loadout: Dictionary,
	appearance: Dictionary = {},
	catalog_descriptors: Dictionary = {},
	emit_toast: bool = false
) -> Dictionary:
	if loadout.is_empty() and appearance.is_empty():
		return {"ok": false, "reason": "empty_loadout_and_appearance"}

	_active_loadout_v2 = loadout.duplicate(true)

	# Register any provided catalog garment descriptors first
	for desc_key_raw: Variant in catalog_descriptors.keys():
		var desc_key: String = str(desc_key_raw).strip_edges()
		var desc_val: Variant = catalog_descriptors[desc_key_raw]
		if not desc_key.is_empty() and desc_val is Dictionary:
			_register_dynamic_garment_descriptor(desc_key, desc_val as Dictionary)

	# Extract flat slot refs from both inventorySlots and wornLayers (L1..L4)
	var inv_slots: Dictionary = loadout.get("inventorySlots", loadout.get("inventory_slots", {})) as Dictionary
	var worn_layers: Dictionary = loadout.get("wornLayers", loadout.get("worn_layers", {})) as Dictionary
	var mount_refs: Dictionary = {} # mountSlot -> EquippedItemRef Dictionary
	for layer_key: String in ["L1", "L2", "L3", "L4"]:
		var lmap_raw: Variant = worn_layers.get(layer_key, null)
		if lmap_raw is Dictionary:
			var lmap: Dictionary = lmap_raw as Dictionary
			for mslot_raw: Variant in lmap.keys():
				var ref_raw: Variant = lmap[mslot_raw]
				if ref_raw is Dictionary:
					var ref_d: Dictionary = ref_raw as Dictionary
					if not bool(ref_d.get("hiddenByOverride", false)):
						mount_refs[str(mslot_raw)] = ref_d

	# Optional outfitPreset shortcut inside loadout
	var preset_ref: String = str(loadout.get("outfitPreset", loadout.get("outfit_preset", ""))).strip_edges().to_lower()
	if not preset_ref.is_empty() and OUTFIT_PRESETS.has(preset_ref):
		var preset_d: Dictionary = OUTFIT_PRESETS[preset_ref] as Dictionary
		for s: String in VALID_SLOTS:
			if preset_d.has(s):
				var r_id: String = _resolve_garment_id_instance(str(preset_d[s]), s)
				if not r_id.is_empty():
					_equipped_slots[s] = r_id

	# Clear per-slot dye overrides if loadout supplies a fresh dye map
	if loadout.has("dyeParameters") or loadout.has("dye_parameters") or loadout.has("dyeChannels") or loadout.has("dye_channels") or not mount_refs.is_empty():
		_slot_dye_overrides.clear()
	_explicit_side_bracers.clear()

	# 1. Torso / Sleeve / Cuff (armor_chest > outer_top > under_top > inventory upper_outfit/torso/chest)
	var torso_ref: Dictionary = _pick_first_mount_ref(mount_refs, ["armor_chest", "outer_top", "under_top", "torso"])
	var torso_gid: String = str(torso_ref.get("garmentId", torso_ref.get("garment_id", ""))).strip_edges()
	if torso_gid.is_empty():
		torso_gid = str(inv_slots.get("upper_outfit", inv_slots.get("torso", inv_slots.get("chest", inv_slots.get("armor", ""))))).strip_edges()
	if not torso_gid.is_empty():
		var r_torso: String = _ensure_garment_registered_for_slot(torso_gid, "torso", torso_ref, catalog_descriptors)
		if not r_torso.is_empty():
			_equipped_slots["torso"] = r_torso
	if torso_ref.has("dyeChannels") and torso_ref["dyeChannels"] is Dictionary:
		_slot_dye_overrides["torso"] = _resolve_dye_dictionary(torso_ref["dyeChannels"] as Dictionary)

	# 2. Cloak / Cape (cape > shawl > inventory cloak_backpiece/cloak)
	var cloak_ref: Dictionary = _pick_first_mount_ref(mount_refs, ["cape", "shawl", "cloak"])
	var cloak_gid: String = str(cloak_ref.get("garmentId", cloak_ref.get("garment_id", ""))).strip_edges()
	if cloak_gid.is_empty() and (inv_slots.has("cloak_backpiece") or inv_slots.has("cloak")):
		var raw_c: Variant = inv_slots.get("cloak_backpiece", inv_slots.get("cloak", null))
		cloak_gid = "" if raw_c == null else str(raw_c).strip_edges()
		if cloak_gid.is_empty():
			_equipped_slots["cloak"] = "cloak_none"
	if not cloak_gid.is_empty():
		var r_cloak: String = _ensure_garment_registered_for_slot(cloak_gid, "cloak", cloak_ref, catalog_descriptors)
		if not r_cloak.is_empty():
			_equipped_slots["cloak"] = r_cloak
	if cloak_ref.has("dyeChannels") and cloak_ref["dyeChannels"] is Dictionary:
		_slot_dye_overrides["cloak"] = _resolve_dye_dictionary(cloak_ref["dyeChannels"] as Dictionary)

	# 3. Bracers L/R (supports asymmetric single item OR distinct bracer.L / bracer.R items!)
	var br_l_ref: Dictionary = _pick_first_mount_ref(mount_refs, ["bracer.L", "bracer_l", "forearm_l"])
	var br_r_ref: Dictionary = _pick_first_mount_ref(mount_refs, ["bracer.R", "bracer_r", "forearm_r"])
	var br_l_id: String = str(br_l_ref.get("garmentId", br_l_ref.get("garment_id", ""))).strip_edges()
	var br_r_id: String = str(br_r_ref.get("garmentId", br_r_ref.get("garment_id", ""))).strip_edges()
	var inv_bracer: Variant = inv_slots.get("bracer", inv_slots.get("bracers", inv_slots.get("wrist", inv_slots.get("wrists", null))))
	var inv_bracer_id: String = "" if inv_bracer == null else str(inv_bracer).strip_edges()
	if not br_l_id.is_empty() or not br_r_id.is_empty():
		var r_bl: String = _ensure_garment_registered_for_slot(br_l_id, "bracer", br_l_ref, catalog_descriptors) if not br_l_id.is_empty() else ""
		var r_br: String = _ensure_garment_registered_for_slot(br_r_id, "bracer", br_r_ref, catalog_descriptors) if not br_r_id.is_empty() else ""
		if not r_bl.is_empty() and r_bl == r_br:
			_equipped_slots["bracer"] = r_bl
		else:
			if not r_bl.is_empty():
				_explicit_side_bracers["L"] = r_bl
			if not r_br.is_empty():
				_explicit_side_bracers["R"] = r_br
			_equipped_slots["bracer"] = r_br if not r_br.is_empty() else r_bl
		if br_l_ref.has("dyeChannels") and br_l_ref["dyeChannels"] is Dictionary:
			_slot_dye_overrides["bracer_l"] = _resolve_dye_dictionary(br_l_ref["dyeChannels"] as Dictionary)
		if br_r_ref.has("dyeChannels") and br_r_ref["dyeChannels"] is Dictionary:
			_slot_dye_overrides["bracer_r"] = _resolve_dye_dictionary(br_r_ref["dyeChannels"] as Dictionary)
	elif not inv_bracer_id.is_empty():
		var r_br_inv: String = _ensure_garment_registered_for_slot(inv_bracer_id, "bracer", {}, catalog_descriptors)
		if not r_br_inv.is_empty():
			_equipped_slots["bracer"] = r_br_inv

	# 4. Gloves (glove.L / glove.R / inventory gloves; also honors linked_glove_item_id on gauntlets!)
	var gl_ref: Dictionary = _pick_first_mount_ref(mount_refs, ["glove.R", "glove.L", "glove_r", "glove_l"])
	var gl_gid: String = str(gl_ref.get("garmentId", gl_ref.get("garment_id", ""))).strip_edges()
	var explicit_glove_key_present: bool = not gl_gid.is_empty() or inv_slots.has("gloves") or inv_slots.has("glove") or inv_slots.has("hands")
	if gl_gid.is_empty() and (inv_slots.has("gloves") or inv_slots.has("glove") or inv_slots.has("hands")):
		var raw_g: Variant = inv_slots.get("gloves", inv_slots.get("glove", inv_slots.get("hands", null)))
		gl_gid = "" if raw_g == null else str(raw_g).strip_edges()
	if not gl_gid.is_empty():
		# Special case: Steppe Falconer gauntlet equipped in inventorySlots.gloves drives BOTH asymmetric bracer + half_finger glove!
		var maybe_bracer: String = _resolve_garment_id_instance(gl_gid, "bracer")
		if maybe_bracer == "steppe_falconer_gauntlet_b":
			_equipped_slots["bracer"] = "steppe_falconer_gauntlet_b"
			_equipped_slots["glove"] = "steppe_falconer_half_gloves"
		else:
			var r_gl: String = _ensure_garment_registered_for_slot(gl_gid, "glove", gl_ref, catalog_descriptors)
			if not r_gl.is_empty():
				_equipped_slots["glove"] = r_gl
	elif explicit_glove_key_present:
		_equipped_slots["glove"] = "glove_none"
	else:
		var br_spec: Dictionary = _lookup_garment_spec(str(_equipped_slots.get("bracer", "")))
		var linked_gl: String = str(br_spec.get("linked_glove_item_id", "")).strip_edges()
		if not linked_gl.is_empty():
			_equipped_slots["glove"] = linked_gl
	if gl_ref.has("dyeChannels") and gl_ref["dyeChannels"] is Dictionary:
		_slot_dye_overrides["glove"] = _resolve_dye_dictionary(gl_ref["dyeChannels"] as Dictionary)

	# Top-level per-slot dyeChannels map (e.g. {"torso": {...}, "glove": {...}, "bracer_l": {...}})
	var top_dye_ch: Variant = loadout.get("dyeChannels", loadout.get("dye_channels", null))
	if top_dye_ch is Dictionary:
		var tdc: Dictionary = top_dye_ch as Dictionary
		for dslot_raw: Variant in tdc.keys():
			var norm_dslot: String = _normalize_dye_slot(str(dslot_raw))
			var dval: Variant = tdc[dslot_raw]
			if not norm_dslot.is_empty() and dval is Dictionary:
				var resolved_d: Dictionary = _resolve_dye_dictionary(dval as Dictionary)
				if not resolved_d.is_empty():
					_slot_dye_overrides[norm_dslot] = resolved_d

	# Global dyeParameters fallback (e.g. PublicAppearanceState / regional paletteSetId)
	var global_dye: Variant = loadout.get("dyeParameters", loadout.get("dye_parameters", null))
	if global_dye is Dictionary and not (global_dye as Dictionary).is_empty():
		var gd: Dictionary = _resolve_dye_dictionary(global_dye as Dictionary)
		if not _slot_dye_overrides.has("torso") and not gd.is_empty():
			_slot_dye_overrides["torso"] = gd

	# 5. AppearanceRecipe (skin tone + eye height)
	if not appearance.is_empty():
		apply_appearance_recipe_v2(appearance, false)

	# 6. Mainhand / Offhand Weapon Instance & Grip Pose
	var mh_raw: Variant = loadout.get("mainHand", loadout.get("main_hand", inv_slots.get("mainHand", inv_slots.get("main_hand", null))))
	var oh_raw: Variant = loadout.get("offHand", loadout.get("off_hand", inv_slots.get("offHand", inv_slots.get("off_hand", null))))
	if mh_raw != null or oh_raw != null:
		var mh_item: String = ""
		var mh_inst: String = ""
		var mh_wc: String = ""
		if mh_raw is Dictionary:
			var md: Dictionary = mh_raw as Dictionary
			mh_item = str(md.get("itemId", md.get("item_id", md.get("assetId", "")))).strip_edges()
			mh_inst = str(md.get("itemInstanceId", md.get("instance_id", md.get("instanceId", "")))).strip_edges()
			mh_wc = str(md.get("weaponClass", md.get("weapon_class", ""))).strip_edges()
		elif mh_raw is String:
			mh_item = (mh_raw as String).strip_edges()
		var oh_item: String = ""
		var oh_inst: String = ""
		var oh_wc: String = ""
		if oh_raw is Dictionary:
			var od: Dictionary = oh_raw as Dictionary
			oh_item = str(od.get("itemId", od.get("item_id", od.get("assetId", "")))).strip_edges()
			oh_inst = str(od.get("itemInstanceId", od.get("instance_id", od.get("instanceId", "")))).strip_edges()
			oh_wc = str(od.get("weaponClass", od.get("weapon_class", ""))).strip_edges()
		elif oh_raw is String:
			oh_item = (oh_raw as String).strip_edges()
		if not mh_item.is_empty() or mh_raw is String or mh_raw is Dictionary:
			equip_weapon_instance(mh_item, mh_inst, mh_wc, oh_item, oh_inst, oh_wc)

	var snap: Dictionary = sync_all(emit_toast)
	return {
		"ok": true,
		"equipped_slots": _equipped_slots.duplicate(true),
		"skin": get_skin_tone_state(),
		"weapon": get_weapon_sync_state(),
		"parity": get_1p_3p_parity_report(),
		"snapshot": snap,
	}


## Channel 5: Synchronizes equipped mainhand & offhand weapon/item instance IDs and
## grip pose across BOTH 1P viewmodel AND 3P skeleton weapon sockets (`grip.R` / `grip.L`).
func equip_weapon_instance(
	item_id: String,
	instance_id: String = "",
	weapon_class: String = "",
	offhand_item_id: String = "",
	offhand_instance_id: String = "",
	offhand_weapon_class: String = ""
) -> Dictionary:
	var norm_item: String = item_id.strip_edges()
	var catalog_profile := Armory.profile(norm_item)
	var resolved_slot_item: String = norm_item
	var resolved_pose: String = "open_idle"
	var resolved_socket: String = "weapon_grip_R"
	var resolved_side: String = "R"
	var resolved_wc: String = weapon_class.strip_edges().to_lower()
	var resolved_off_wc: String = offhand_weapon_class.strip_edges().to_lower()

	if _player_controller != null and is_instance_valid(_player_controller):
		_syncing_weapon = true
		if _player_controller.has_method("set_held_equipment_instance"):
			_player_controller.call(
				"set_held_equipment_instance",
				norm_item,
				instance_id,
				weapon_class,
				offhand_item_id,
				offhand_instance_id,
				offhand_weapon_class
			)
		elif _player_controller.has_method("set_viewmodel_item"):
			_player_controller.call("set_viewmodel_item", norm_item)
		if catalog_profile.is_empty() and offhand_item_id.is_empty() and offhand_instance_id.is_empty() and _player_controller.has_method("set_offhand_equipment_instance"):
			_player_controller.call("set_offhand_equipment_instance", "", "", "")
		if _player_controller.has_method("get_held_equipment_state"):
			var hst: Dictionary = _player_controller.call("get_held_equipment_state") as Dictionary
			resolved_slot_item = str(hst.get("item_id", norm_item))
			resolved_pose = str(hst.get("hand_pose", "open_idle"))
			resolved_socket = str(hst.get("grip_socket", "weapon_grip_R"))
			resolved_side = str(hst.get("grip_side", "R"))
			resolved_wc = str(hst.get("mainhand_weapon_class", resolved_wc))
			resolved_off_wc = str(hst.get("offhand_weapon_class", resolved_off_wc))
		_syncing_weapon = false
	else:
		resolved_pose = _fallback_pose_for_item(norm_item)
		resolved_side = "L" if resolved_pose == "bow_draw" else "R"
		resolved_socket = "bow_riser_L" if resolved_side == "L" else "weapon_grip_R"

	_weapon_state = {
		"mainhand_item_id": resolved_slot_item,
		"mainhand_raw_item_id": norm_item,
		"mainhand_instance_id": instance_id.strip_edges(),
		"mainhand_weapon_class": resolved_wc,
		"offhand_item_id": offhand_item_id.strip_edges(),
		"offhand_instance_id": offhand_instance_id.strip_edges(),
		"offhand_weapon_class": resolved_off_wc,
		"hand_pose": resolved_pose,
		"grip_socket": resolved_socket,
		"grip_side": resolved_side,
	}
	if not catalog_profile.is_empty():
		_weapon_state["mainhand_item_id"] = norm_item
		_weapon_state = _third_armory.catalog_state(_weapon_state, catalog_profile)
	_sync_3p_weapon_sockets()
	var w_out: Dictionary = get_weapon_sync_state()
	equipment_instance_synced.emit(w_out)
	return w_out


func get_weapon_sync_state() -> Dictionary:
	var out: Dictionary = _weapon_state.duplicate(true)
	out["tp_weapon_sockets"] = get_3p_weapon_mount_state()
	return out


func get_3p_weapon_mount_state() -> Dictionary:
	var out: Dictionary = {}
	for sk_raw: Variant in _managed_3p_weapon_sockets.keys():
		var sk: String = str(sk_raw)
		var rec: Dictionary = _managed_3p_weapon_sockets[sk_raw] as Dictionary
		var nd: Variant = rec.get("node", null)
		var anc: Variant = rec.get("anchor", null)
		var valid: bool = (nd is Node3D and is_instance_valid(nd))
		out[sk] = {
			"mounted": valid,
			"socket_id": sk,
			"asset_id": str(rec.profile.id),
			"glb_path": str(rec.profile.glb_path),
			"grip_m": [rec.grip.x, rec.grip.y, rec.grip.z],
			"bone_name": (anc as BoneAttachment3D).bone_name if (anc is BoneAttachment3D and is_instance_valid(anc)) else "",
			"item_id": str(rec.get("item_id", "")),
			"instance_id": str(rec.get("instance_id", "")),
			"weapon_class": str(rec.get("weapon_class", "")),
			"hand_pose": str(rec.get("hand_pose", "")),
			"wetness_01": snappedf(_environmental_wetness, 0.001),
		}
	return out


## Channel 6: Unified environmental wetness & weather film (`wetness_01` in [0.0..1.0])
## synchronized identically onto 1P hands/sleeves/bracers/gloves AND 3P body/garments/weapons.
func set_environmental_wetness(wetness: float) -> Dictionary:
	_environmental_wetness = clampf(wetness, 0.0, 1.0)
	_active_fp_overrides = compute_effective_fp_overrides()
	_apply_fp_material_overrides(_active_fp_overrides)
	_sync_3p_garment_materials(_active_fp_overrides)
	_sync_3p_avatar_skin_and_wetness(_active_fp_overrides)
	_sync_3p_weapon_wetness()
	fp_material_overrides_applied.emit(_active_fp_overrides.duplicate(true))
	wetness_synced.emit(_environmental_wetness, {
		"wetness_01": snappedf(_environmental_wetness, 0.001),
		"fp_synced_mesh_count": _fp_synced_mesh_count,
		"tp_synced_skin_meshes": _tp_synced_skin_mesh_count,
	})
	return _active_fp_overrides.duplicate(true)


func set_wetness_01(wetness: float) -> Dictionary:
	return set_environmental_wetness(wetness)


func get_wetness_01() -> float:
	return _environmental_wetness


## Runs a full deterministic synchronization pass:
##   1. 3P WearableFitter mounts + XpbdClothCollider cape sheet + 3P weapon sockets
##   2. 1P Sculpted hands/sleeves/cuffs/bracers L-R/gloves/skin/wetness material overrides
##   3. 3P body skin & garment/weapon wetness parity sync
##   4. Authoritative RPG equipment stat recalculation + push to SeedRpgProgressionV2 & SeedHud
func sync_all(emit_hud_toast: bool = false) -> Dictionary:
	_sync_revision += 1
	_active_fp_overrides = compute_effective_fp_overrides()
	_sync_all_3p_mounts()
	_rebuild_xpbd_cape_sheet()
	_sync_3p_weapon_sockets()
	_apply_fp_material_overrides(_active_fp_overrides)
	_sync_3p_garment_materials(_active_fp_overrides)
	_sync_3p_avatar_skin_and_wetness(_active_fp_overrides)
	_sync_3p_weapon_wetness()
	_active_stats = compute_equipment_stats()
	_push_stats_to_rpg()
	_push_stats_to_hud(emit_hud_toast)

	if _hydrator != null and _owns_hydrator:
		_hydrator.trim_non_static_lru()
		_hydrator.trim_lru_to(16, false)
	fp_material_overrides_applied.emit(_active_fp_overrides.duplicate(true))
	equipment_stats_recalculated.emit(_active_stats.duplicate(true))
	var snap: Dictionary = get_wardrobe_snapshot()
	wardrobe_synced.emit(snap)
	return snap


## Steps the active 3P XPBD cape cloth against live AvatarRig / Skeleton3D body capsules
## with mandatory >= 0.025m safety margin and zero body penetration.
## Skips XPBD stepping in 1st-person mode (cape is hidden behind camera) and cleanly
## re-snaps to the live 3P pose when returning to 3rd-person view.
func step_cape_cloth(
	dt: float,
	wind: Vector3 = Vector3(0.4, 0.0, -1.6),
	force_step: bool = false
) -> Dictionary:
	if not bool(_active_cape_config.get("enabled", false)) or _active_cape_sheet.is_empty():
		return {
			"active": false,
			"penetrating_count": 0,
			"margin_violation_count": 0,
			"collider_count": 0,
		}
	if _avatar_root == null or not is_instance_valid(_avatar_root):
		return {
			"active": false,
			"penetrating_count": 0,
			"margin_violation_count": 0,
			"collider_count": 0,
		}

	var safety_margin_m: float = float(_active_cape_config.get("safety_margin_m", XpbdClothCollider.DEFAULT_SAFETY_MARGIN_M))
	var scabbard_on: bool = bool(_active_cape_config.get("weapon_scabbard_enabled", true))

	if not force_step and _is_player_first_person():
		_cape_was_first_person = true
		_cape_needs_pose_resnap = true
		_last_cape_audit = {
			"active": true,
			"skipped_first_person": true,
			"penetrating_count": 0,
			"margin_violation_count": 0,
			"max_penetration_m": 0.0,
			"min_clearance_m": safety_margin_m,
			"collider_count": 8 if scabbard_on else 7,
			"projections": 0,
		}
		return _last_cape_audit.duplicate(true)

	if _cape_needs_pose_resnap or _cape_was_first_person:
		XpbdClothCollider.reset_sheet_to_avatar_pose(_active_cape_sheet, _avatar_root, scabbard_on)
		_cape_needs_pose_resnap = false
		_cape_was_first_person = false

	var substeps: int = int(_active_cape_config.get("substeps", 2))
	var solver_iters: int = int(_active_cape_config.get("solver_iters", 2))

	var audit: Dictionary = XpbdClothCollider.step_xpbd_sheet(
		_active_cape_sheet,
		_avatar_root,
		dt,
		wind,
		substeps,
		solver_iters,
		safety_margin_m,
		scabbard_on,
		false
	)
	_last_cape_audit = {
		"active": true,
		"skipped_first_person": false,
		"penetrating_count": int(audit.get("penetrating_count", 0)),
		"margin_violation_count": int(audit.get("margin_violation_count", 0)),
		"max_penetration_m": float(audit.get("max_penetration_m", 0.0)),
		"min_clearance_m": float(audit.get("min_clearance_m", 0.0)),
		"collider_count": int(audit.get("collider_count", 0)),
		"projections": int(audit.get("projections", 0)),
	}
	return _last_cape_audit.duplicate(true)


## On-demand diagnostic penetration check (never invoked inside live per-frame stepping).
func audit_cape_cloth_penetrations() -> Dictionary:
	if not bool(_active_cape_config.get("enabled", false)) or _active_cape_sheet.is_empty():
		return {"active": false, "penetrating_count": 0, "margin_violation_count": 0, "collider_count": 0}
	if _avatar_root == null or not is_instance_valid(_avatar_root):
		return {"active": false, "penetrating_count": 0, "margin_violation_count": 0, "collider_count": 0}
	var safety_margin_m: float = float(_active_cape_config.get("safety_margin_m", XpbdClothCollider.DEFAULT_SAFETY_MARGIN_M))
	var scabbard_on: bool = bool(_active_cape_config.get("weapon_scabbard_enabled", true))
	var cols: Array[Dictionary] = XpbdClothCollider.build_body_colliders_from_avatar(_avatar_root, scabbard_on, safety_margin_m)
	var pos: PackedVector3Array = _active_cape_sheet.get("positions", PackedVector3Array()) as PackedVector3Array
	var inv_m: PackedFloat32Array = _active_cape_sheet.get("inv_masses", PackedFloat32Array()) as PackedFloat32Array
	var res: Dictionary = XpbdClothCollider.count_penetrations(pos, inv_m, cols, safety_margin_m, true)
	res["active"] = true
	res["collider_count"] = cols.size()
	return res


func _is_player_first_person() -> bool:
	if _player_controller != null and is_instance_valid(_player_controller) and _player_controller.has_method("is_first_person"):
		return bool(_player_controller.call("is_first_person"))
	return false


func compute_effective_fp_overrides() -> Dictionary:
	var torso_id: String = str(_equipped_slots.get("torso", "royal_morningstar_surcoat"))
	var cloak_id: String = str(_equipped_slots.get("cloak", "cloak_none"))
	var bracer_id: String = str(_equipped_slots.get("bracer", "bracer_auto"))
	var glove_id: String = str(_equipped_slots.get("glove", "glove_none"))

	var torso_spec: Dictionary = _lookup_garment_spec(torso_id)
	if torso_spec.is_empty():
		torso_spec = GARMENT_REGISTRY["royal_morningstar_surcoat"] as Dictionary
	var cloak_spec: Dictionary = _lookup_garment_spec(cloak_id)
	if cloak_spec.is_empty():
		cloak_spec = GARMENT_REGISTRY["cloak_none"] as Dictionary
	var bracer_spec: Dictionary = _lookup_garment_spec(bracer_id)
	if bracer_spec.is_empty():
		bracer_spec = GARMENT_REGISTRY["bracer_auto"] as Dictionary
	var glove_spec: Dictionary = _lookup_garment_spec(glove_id)
	if glove_spec.is_empty():
		glove_spec = GARMENT_REGISTRY["glove_none"] as Dictionary
	var eff_glove_style: String = str(glove_spec.get("glove_style", "none"))

	var t_fp: Dictionary = torso_spec.get("fp_override", {}) as Dictionary
	var c_fp: Dictionary = cloak_spec.get("fp_override", {}) as Dictionary
	var b_fp: Dictionary = bracer_spec.get("fp_override", {}) as Dictionary
	var g_fp: Dictionary = glove_spec.get("fp_override", {}) as Dictionary

	var cuff_style: String = str(t_fp.get("cuff_style", torso_spec.get("cuff_style", "tailored")))
	var sleeve_primary_dry: Color = _arr_to_color(t_fp.get("sleeve_primary_tint", null), Color(0.165, 0.263, 0.400, 1.0))
	var sleeve_secondary_dry: Color = _arr_to_color(t_fp.get("sleeve_secondary_tint", null), Color(0.894, 0.855, 0.776, 1.0))
	var sleeve_rough_dry: float = clampf(float(t_fp.get("sleeve_roughness", 0.84)), 0.04, 1.0)
	var sleeve_metal: float = clampf(float(t_fp.get("sleeve_metallic", 0.02)), 0.0, 1.0)

	# Apply torso per-instance dye palette if configured
	var torso_dye: Dictionary = _slot_dye_overrides.get("torso", {}) as Dictionary
	if not torso_dye.is_empty():
		if torso_dye.has("primary"):
			sleeve_primary_dry = _parse_hex_or_color(torso_dye["primary"], sleeve_primary_dry)
		if torso_dye.has("secondary"):
			sleeve_secondary_dry = _parse_hex_or_color(torso_dye["secondary"], sleeve_secondary_dry)
		elif torso_dye.has("accent"):
			sleeve_secondary_dry = _parse_hex_or_color(torso_dye["accent"], sleeve_secondary_dry)

	# Cloak fur/cuff accent (e.g. Frostpeak Fur Cloak or Falconer Wolf-Fur Wind Cloak)
	var cuff_blend: float = clampf(float(c_fp.get("cuff_accent_blend", 0.0)), 0.0, 1.0)
	var cloak_dye: Dictionary = _slot_dye_overrides.get("cloak", {}) as Dictionary
	if cuff_blend > 0.001 and c_fp.has("cuff_secondary_tint"):
		var cloak_cuff: Color = _arr_to_color(c_fp.get("cuff_secondary_tint", null), sleeve_secondary_dry)
		if cloak_dye.has("fur"):
			cloak_cuff = _parse_hex_or_color(cloak_dye["fur"], cloak_cuff)
		elif cloak_dye.has("accent"):
			cloak_cuff = _parse_hex_or_color(cloak_dye["accent"], cloak_cuff)
		sleeve_secondary_dry = sleeve_secondary_dry.lerp(cloak_cuff, cuff_blend)
	sleeve_rough_dry = clampf(sleeve_rough_dry + float(c_fp.get("sleeve_roughness_delta", 0.0)), 0.04, 1.0)

	var trim_material: String = str(t_fp.get("trim_material", "gold"))
	var trim_tint_dry: Color = _arr_to_color(t_fp.get("trim_tint", null), Color(0.898, 0.733, 0.322, 1.0))
	var trim_rough_dry: float = clampf(float(t_fp.get("trim_roughness", 0.26)), 0.04, 1.0)
	var trim_metal: float = clampf(float(t_fp.get("trim_metallic", 0.90)), 0.0, 1.0)
	if not torso_dye.is_empty():
		if torso_dye.has("metal"):
			trim_tint_dry = _parse_hex_or_color(torso_dye["metal"], trim_tint_dry)
		elif torso_dye.has("accent"):
			trim_tint_dry = _parse_hex_or_color(torso_dye["accent"], trim_tint_dry)

	var vambrace_tint_dry: Color = _arr_to_color(t_fp.get("vambrace_tint", null), Color(0.424, 0.243, 0.137, 1.0))
	var vambrace_rough_dry: float = clampf(float(t_fp.get("vambrace_roughness", 0.72)), 0.04, 1.0)
	var vambrace_metal: float = clampf(float(t_fp.get("vambrace_metallic", 0.04)), 0.0, 1.0)
	var vambrace_gloss_dry: float = clampf(float(t_fp.get("vambrace_wetness_gloss", 0.12)), 0.0, 1.0)

	if bool(b_fp.get("override_vambrace", false)):
		vambrace_tint_dry = _arr_to_color(b_fp.get("vambrace_tint", null), vambrace_tint_dry)
		vambrace_rough_dry = clampf(float(b_fp.get("vambrace_roughness", vambrace_rough_dry)), 0.04, 1.0)
		vambrace_metal = clampf(float(b_fp.get("vambrace_metallic", vambrace_metal)), 0.0, 1.0)
		vambrace_gloss_dry = clampf(float(b_fp.get("vambrace_wetness_gloss", vambrace_gloss_dry)), 0.0, 1.0)

	if bool(b_fp.get("override_trim", false)):
		trim_material = str(b_fp.get("trim_material", trim_material))
		trim_tint_dry = _arr_to_color(b_fp.get("trim_tint", null), trim_tint_dry)
		trim_rough_dry = clampf(float(b_fp.get("trim_roughness", trim_rough_dry)), 0.04, 1.0)
		trim_metal = clampf(float(b_fp.get("trim_metallic", trim_metal)), 0.0, 1.0)

	var bracer_dye: Dictionary = _slot_dye_overrides.get("bracer", {}) as Dictionary
	if not bracer_dye.is_empty():
		if bracer_dye.has("leather"):
			vambrace_tint_dry = _parse_hex_or_color(bracer_dye["leather"], vambrace_tint_dry)
		elif bracer_dye.has("primary"):
			vambrace_tint_dry = _parse_hex_or_color(bracer_dye["primary"], vambrace_tint_dry)
		if bracer_dye.has("metal"):
			trim_tint_dry = _parse_hex_or_color(bracer_dye["metal"], trim_tint_dry)

	# Resolve per-side L / R bracer profiles (supports Plan B asymmetric falconer perch-gauntlet vs archer bracer!)
	var bracer_left: Dictionary = _compute_side_bracer_profile(
		"L",
		bracer_spec,
		vambrace_tint_dry,
		vambrace_rough_dry,
		vambrace_metal,
		vambrace_gloss_dry,
		trim_material,
		trim_tint_dry,
		trim_rough_dry,
		trim_metal,
		float(c_fp.get("wetness_gloss_bonus", 0.0))
	)
	var bracer_right: Dictionary = _compute_side_bracer_profile(
		"R",
		bracer_spec,
		vambrace_tint_dry,
		vambrace_rough_dry,
		vambrace_metal,
		vambrace_gloss_dry,
		trim_material,
		trim_tint_dry,
		trim_rough_dry,
		trim_metal,
		float(c_fp.get("wetness_gloss_bonus", 0.0))
	)
	var bracer_asymmetric: bool = (
		bool(bracer_spec.get("asymmetric_sides", false))
		or str(_explicit_side_bracers.get("L", "")) != str(_explicit_side_bracers.get("R", ""))
		or str(bracer_left.get("hex", "")) != str(bracer_right.get("hex", ""))
		or str(bracer_left.get("role", "")) != str(bracer_right.get("role", ""))
	)

	# Apply unified wetness film to sleeve, trim, vambrace, glove, and living skin
	var sleeve_wet: Dictionary = _compute_wet_surface_params(sleeve_primary_dry, sleeve_rough_dry, sleeve_metal, 0.0, _environmental_wetness, true)
	var sleeve_sec_wet: Dictionary = _compute_wet_surface_params(sleeve_secondary_dry, clampf(lerpf(sleeve_rough_dry, 0.72, 0.35), 0.04, 1.0), sleeve_metal * 0.25, 0.0, _environmental_wetness, true)
	var trim_wet: Dictionary = _compute_wet_surface_params(trim_tint_dry, trim_rough_dry, trim_metal, 0.0, _environmental_wetness, false)
	var vamb_wet_r: Dictionary = _compute_wet_surface_params(
		_arr_to_color(bracer_right["dry_tint"], vambrace_tint_dry),
		float(bracer_right["dry_roughness"]),
		float(bracer_right["metallic"]),
		float(bracer_right["dry_wetness_gloss"]),
		_environmental_wetness,
		true
	)

	var sleeve_primary: Color = sleeve_wet["albedo"] as Color
	var sleeve_secondary: Color = sleeve_sec_wet["albedo"] as Color
	var sleeve_rough: float = float(sleeve_wet["roughness"])
	var sleeve_clearcoat: float = float(sleeve_wet["clearcoat"])
	var trim_tint: Color = trim_wet["albedo"] as Color
	var trim_rough: float = float(trim_wet["roughness"])
	var trim_clearcoat: float = float(trim_wet["clearcoat"])
	var vambrace_tint: Color = vamb_wet_r["albedo"] as Color
	var vambrace_rough: float = float(vamb_wet_r["roughness"])
	var vambrace_gloss: float = clampf(
		float(bracer_right["dry_wetness_gloss"]) + float(c_fp.get("wetness_gloss_bonus", 0.0)) + _environmental_wetness * 0.45,
		0.0,
		1.0
	)

	# Resolve glove dye palette & wetness
	var glove_dye: Dictionary = _slot_dye_overrides.get("glove", {}) as Dictionary
	var glove_custom_tint: bool = bool(glove_spec.get("custom_glove_tint", false)) or not glove_dye.is_empty()
	var glove_tint_dry: Color = _arr_to_color(g_fp.get("glove_tint", glove_spec.get("primary_color", null)), Color(0.176, 0.157, 0.169, 1.0))
	var glove_accent_dry: Color = _arr_to_color(glove_spec.get("accent_color", null), Color(0.659, 0.486, 0.259, 1.0))
	var glove_rough_dry: float = clampf(float(g_fp.get("glove_roughness", 0.66)), 0.04, 1.0)
	var glove_metal: float = clampf(float(g_fp.get("glove_metallic", 0.05)), 0.0, 1.0)
	if not glove_dye.is_empty():
		if glove_dye.has("primary"):
			glove_tint_dry = _parse_hex_or_color(glove_dye["primary"], glove_tint_dry)
		elif glove_dye.has("leather"):
			glove_tint_dry = _parse_hex_or_color(glove_dye["leather"], glove_tint_dry)
		if glove_dye.has("accent"):
			glove_accent_dry = _parse_hex_or_color(glove_dye["accent"], glove_accent_dry)
		elif glove_dye.has("metal"):
			glove_accent_dry = _parse_hex_or_color(glove_dye["metal"], glove_accent_dry)
	var glove_wet: Dictionary = _compute_wet_surface_params(glove_tint_dry, glove_rough_dry, glove_metal, 0.10, _environmental_wetness, true)
	var glove_tint_eff: Color = glove_wet["albedo"] as Color

	# Resolve living skin state (strictly decoupled from torso/cloak wardrobe channels!)
	var skin_state: Dictionary = get_skin_tone_state()

	return {
		"source_torso": torso_id,
		"source_cloak": cloak_id,
		"source_bracer": bracer_id,
		"source_glove": glove_id,
		"glove_style": eff_glove_style,
		"cuff_style": cuff_style,
		"wetness_01": snappedf(_environmental_wetness, 0.001),
		"sleeve_primary_tint": _color_to_arr(sleeve_primary),
		"sleeve_primary_dry_tint": _color_to_arr(sleeve_primary_dry),
		"sleeve_primary_hex": "#" + sleeve_primary.to_html(false),
		"sleeve_secondary_tint": _color_to_arr(sleeve_secondary),
		"sleeve_secondary_dry_tint": _color_to_arr(sleeve_secondary_dry),
		"sleeve_secondary_hex": "#" + sleeve_secondary.to_html(false),
		"sleeve_roughness": snappedf(sleeve_rough, 0.001),
		"sleeve_dry_roughness": snappedf(sleeve_rough_dry, 0.001),
		"sleeve_metallic": snappedf(sleeve_metal, 0.001),
		"sleeve_clearcoat": snappedf(sleeve_clearcoat, 0.001),
		"trim_material": trim_material,
		"trim_tint": _color_to_arr(trim_tint),
		"trim_dry_tint": _color_to_arr(trim_tint_dry),
		"trim_hex": "#" + trim_tint.to_html(false),
		"trim_roughness": snappedf(trim_rough, 0.001),
		"trim_dry_roughness": snappedf(trim_rough_dry, 0.001),
		"trim_metallic": snappedf(trim_metal, 0.001),
		"trim_clearcoat": snappedf(trim_clearcoat, 0.001),
		"vambrace_tint": _color_to_arr(vambrace_tint),
		"vambrace_dry_tint": _color_to_arr(_arr_to_color(bracer_right["dry_tint"], vambrace_tint_dry)),
		"vambrace_hex": "#" + vambrace_tint.to_html(false),
		"vambrace_roughness": snappedf(vambrace_rough, 0.001),
		"vambrace_dry_roughness": snappedf(float(bracer_right["dry_roughness"]), 0.001),
		"vambrace_metallic": snappedf(float(bracer_right["metallic"]), 0.001),
		"vambrace_wetness_gloss": snappedf(vambrace_gloss, 0.001),
		"bracer_asymmetric": bracer_asymmetric,
		"bracer_left": bracer_left,
		"bracer_right": bracer_right,
		"glove_custom_tint": glove_custom_tint,
		"glove_tint": _color_to_arr(glove_tint_eff),
		"glove_dry_tint": _color_to_arr(glove_tint_dry),
		"glove_hex": "#" + glove_tint_eff.to_html(false),
		"glove_accent_tint": _color_to_arr(glove_accent_dry),
		"glove_roughness": snappedf(float(glove_wet["roughness"]), 0.001),
		"glove_metallic": snappedf(glove_metal, 0.001),
		"glove_clearcoat": snappedf(float(glove_wet["clearcoat"]), 0.001),
		"skin_living": skin_state,
		"skin_living_preserved": true,
	}


func _compute_side_bracer_profile(
	side: String,
	base_bracer_spec: Dictionary,
	fallback_tint: Color,
	fallback_rough: float,
	fallback_metal: float,
	fallback_gloss: float,
	fallback_trim_mat: String,
	fallback_trim_tint: Color,
	fallback_trim_rough: float,
	fallback_trim_metal: float,
	cloak_gloss_bonus: float
) -> Dictionary:
	var side_spec: Dictionary = base_bracer_spec
	var explicit_id: String = str(_explicit_side_bracers.get(side, "")).strip_edges()
	if not explicit_id.is_empty():
		var looked: Dictionary = _lookup_garment_spec(explicit_id)
		if not looked.is_empty():
			side_spec = looked

	var tint: Color = fallback_tint
	var rough: float = fallback_rough
	var metal: float = fallback_metal
	var gloss: float = fallback_gloss
	var t_mat: String = fallback_trim_mat
	var t_tint: Color = fallback_trim_tint
	var t_rough: float = fallback_trim_rough
	var t_metal: float = fallback_trim_metal
	var role: String = "standard_bracer"
	var dims: Array = side_spec.get("fallback_dims", [0.10, 0.22, 0.10]) as Array
	var perch_ridge: bool = false

	var s_fp: Dictionary = side_spec.get("fp_override", {}) as Dictionary
	if not explicit_id.is_empty() and bool(s_fp.get("override_vambrace", false)):
		tint = _arr_to_color(s_fp.get("vambrace_tint", null), tint)
		rough = clampf(float(s_fp.get("vambrace_roughness", rough)), 0.04, 1.0)
		metal = clampf(float(s_fp.get("vambrace_metallic", metal)), 0.0, 1.0)
		gloss = clampf(float(s_fp.get("vambrace_wetness_gloss", gloss)), 0.0, 1.0)
	if not explicit_id.is_empty() and bool(s_fp.get("override_trim", false)):
		t_mat = str(s_fp.get("trim_material", t_mat))
		t_tint = _arr_to_color(s_fp.get("trim_tint", null), t_tint)
		t_rough = clampf(float(s_fp.get("trim_roughness", t_rough)), 0.04, 1.0)
		t_metal = clampf(float(s_fp.get("trim_metallic", t_metal)), 0.0, 1.0)

	var side_ov_map: Variant = side_spec.get("side_overrides", null)
	if side_ov_map is Dictionary and (side_ov_map as Dictionary).has(side):
		var sov: Dictionary = (side_ov_map as Dictionary)[side] as Dictionary
		role = str(sov.get("role", role))
		tint = _arr_to_color(sov.get("vambrace_tint", null), tint)
		rough = clampf(float(sov.get("vambrace_roughness", rough)), 0.04, 1.0)
		metal = clampf(float(sov.get("vambrace_metallic", metal)), 0.0, 1.0)
		gloss = clampf(float(sov.get("vambrace_wetness_gloss", gloss)), 0.0, 1.0)
		t_mat = str(sov.get("trim_material", t_mat))
		t_tint = _arr_to_color(sov.get("trim_tint", null), t_tint)
		t_rough = clampf(float(sov.get("trim_roughness", t_rough)), 0.04, 1.0)
		t_metal = clampf(float(sov.get("trim_metallic", t_metal)), 0.0, 1.0)
		if sov.has("dims") and sov["dims"] is Array:
			dims = sov["dims"] as Array
		perch_ridge = bool(sov.get("perch_ridge", false))

	var side_dye_key: String = "bracer_l" if side == "L" else "bracer_r"
	var side_dye: Dictionary = _slot_dye_overrides.get(side_dye_key, {}) as Dictionary
	if not side_dye.is_empty():
		if side_dye.has("leather"):
			tint = _parse_hex_or_color(side_dye["leather"], tint)
		elif side_dye.has("primary"):
			tint = _parse_hex_or_color(side_dye["primary"], tint)
		if side_dye.has("metal"):
			t_tint = _parse_hex_or_color(side_dye["metal"], t_tint)

	var wet_p: Dictionary = _compute_wet_surface_params(tint, rough, metal, gloss, _environmental_wetness, true)
	var eff_tint: Color = wet_p["albedo"] as Color
	var eff_rough: float = float(wet_p["roughness"])
	var eff_gloss: float = clampf(gloss + cloak_gloss_bonus + _environmental_wetness * 0.45, 0.0, 1.0)
	var t_wet_p: Dictionary = _compute_wet_surface_params(t_tint, t_rough, t_metal, 0.0, _environmental_wetness, false)
	var eff_t_tint: Color = t_wet_p["albedo"] as Color

	return {
		"side": side,
		"item_id": str(side_spec.get("item_id", "")),
		"role": role,
		"perch_ridge": perch_ridge,
		"dims": dims.duplicate(),
		"dry_tint": _color_to_arr(tint),
		"tint": _color_to_arr(eff_tint),
		"hex": "#" + eff_tint.to_html(false),
		"dry_roughness": snappedf(rough, 0.001),
		"roughness": snappedf(eff_rough, 0.001),
		"metallic": snappedf(metal, 0.001),
		"dry_wetness_gloss": snappedf(gloss, 0.001),
		"wetness_gloss": snappedf(eff_gloss, 0.001),
		"trim_material": t_mat,
		"trim_dry_tint": _color_to_arr(t_tint),
		"trim_tint": _color_to_arr(eff_t_tint),
		"trim_hex": "#" + eff_t_tint.to_html(false),
		"trim_roughness": snappedf(float(t_wet_p["roughness"]), 0.001),
		"trim_metallic": snappedf(t_metal, 0.001),
	}


static func _compute_wet_surface_params(
	base_albedo: Color,
	base_roughness: float,
	base_metallic: float,
	base_clearcoat: float,
	wetness_01: float,
	is_porous: bool = true
) -> Dictionary:
	var w: float = clampf(wetness_01, 0.0, 1.0)
	if w <= 0.001:
		return {
			"albedo": base_albedo,
			"roughness": clampf(base_roughness, 0.04, 1.0),
			"clearcoat": clampf(base_clearcoat, 0.0, 1.0),
			"clearcoat_roughness": lerpf(0.28, 0.06, clampf(base_clearcoat, 0.0, 1.0)),
			"darken_factor": 1.0,
		}
	var metal_f: float = clampf(base_metallic, 0.0, 1.0)
	var min_darken: float = 0.54 if is_porous else 0.84
	var darken: float = lerpf(1.0, min_darken, w * (1.0 - metal_f))
	var wet_albedo := Color(
		clampf(base_albedo.r * darken, 0.0, 1.0),
		clampf(base_albedo.g * darken, 0.0, 1.0),
		clampf(base_albedo.b * darken, 0.0, 1.0),
		base_albedo.a
	)
	var target_r: float = 0.22 if is_porous else 0.16
	var wet_r: float = clampf(lerpf(base_roughness, minf(base_roughness, target_r), w * 0.72), 0.04, 1.0)
	var wet_cc: float = clampf(maxf(base_clearcoat, w * 0.65), 0.0, 1.0)
	var wet_cc_r: float = lerpf(0.24, 0.05, maxf(w, wet_cc))
	return {
		"albedo": wet_albedo,
		"roughness": wet_r,
		"clearcoat": wet_cc,
		"clearcoat_roughness": wet_cc_r,
		"darken_factor": darken,
	}


func compute_equipment_stats() -> Dictionary:
	var armor_rating: float = 0.0
	var regen_delta_sum: float = 0.0
	var cold_resist: float = 0.0
	var rain_resist: float = 0.0
	var encumbrance_kg: float = 0.0
	var atk_bonus: int = 0
	var def_bonus: int = 0
	var mag_bonus: int = 0
	var hp_bonus: int = 0
	var mana_bonus: int = 0
	var stamina_bonus: int = 0

	for slot: String in VALID_SLOTS:
		var item_id: String = str(_equipped_slots.get(slot, ""))
		var spec: Dictionary = _lookup_garment_spec(item_id)
		if spec.is_empty():
			continue
		var st: Dictionary = spec.get("stats", {}) as Dictionary
		armor_rating += float(st.get("armor_rating", 0.0))
		regen_delta_sum += (float(st.get("stamina_regen_mult", 1.0)) - 1.0)
		cold_resist += float(st.get("cold_resist", 0.0))
		rain_resist += float(st.get("rain_resist", 0.0))
		encumbrance_kg += float(st.get("encumbrance_kg", 0.0))
		atk_bonus += int(st.get("atk", 0))
		def_bonus += int(st.get("def", 0))
		mag_bonus += int(st.get("mag", 0))
		hp_bonus += int(st.get("hp", 0))
		mana_bonus += int(st.get("mana", 0))
		stamina_bonus += int(st.get("stamina", 0))

	var encumbrance_penalty: float = maxf(0.0, (encumbrance_kg - 8.0) * 0.015)
	var stamina_regen_mult: float = clampf(1.0 + regen_delta_sum - encumbrance_penalty, 0.55, 1.40)
	var encumbrance_tier: String = "light"
	var move_speed_mult: float = 1.04
	if encumbrance_kg > 12.5:
		encumbrance_tier = "heavy"
		move_speed_mult = 0.92
	elif encumbrance_kg > 6.0:
		encumbrance_tier = "medium"
		move_speed_mult = 1.00

	var rpg_stats: Dictionary = {}
	if _rpg_progression != null and is_instance_valid(_rpg_progression) and _rpg_progression.has_method("compute_hero_stats"):
		var raw_rpg: Variant = _rpg_progression.call("compute_hero_stats")
		if raw_rpg is Dictionary:
			rpg_stats = (raw_rpg as Dictionary).duplicate(true)

	return {
		"armor_rating": snappedf(armor_rating, 0.01),
		"stamina_regen_mult": snappedf(stamina_regen_mult, 0.001),
		"cold_resist": snappedf(clampf(cold_resist, 0.0, 95.0), 0.01),
		"rain_resist": snappedf(clampf(rain_resist, 0.0, 95.0), 0.01),
		"encumbrance_kg": snappedf(encumbrance_kg, 0.01),
		"encumbrance_tier": encumbrance_tier,
		"move_speed_mult": snappedf(move_speed_mult, 0.001),
		"atk_bonus": atk_bonus,
		"def_bonus": def_bonus,
		"mag_bonus": mag_bonus,
		"hp_bonus": hp_bonus,
		"mana_bonus": mana_bonus,
		"stamina_bonus": stamina_bonus,
		"rpg_hero_stats": rpg_stats,
	}


func get_equipped_slots() -> Dictionary:
	return _equipped_slots.duplicate(true)


func get_active_fp_overrides() -> Dictionary:
	return _active_fp_overrides.duplicate(true)


func get_equipment_stats() -> Dictionary:
	return _active_stats.duplicate(true)


func get_active_cape_config() -> Dictionary:
	return _active_cape_config.duplicate(true)


func get_last_cape_audit() -> Dictionary:
	return _last_cape_audit.duplicate(true)


func build_hud_wardrobe_buffs() -> Array[Dictionary]:
	var buffs: Array[Dictionary] = []
	var st: Dictionary = _active_stats if not _active_stats.is_empty() else compute_equipment_stats()
	var armor_v: float = float(st.get("armor_rating", 0.0))
	var cold_r: float = float(st.get("cold_resist", 0.0))
	var rain_r: float = float(st.get("rain_resist", 0.0))
	var tier: String = str(st.get("encumbrance_tier", "medium"))

	if armor_v >= 20.0:
		buffs.append({
			"id": "wardrobe_armor",
			"label": "重甲护体 %.0f" % armor_v,
			"remaining_s": -1.0,
			"color": Color("#ffcf8c"),
		})
	if cold_r >= 40.0:
		buffs.append({
			"id": "wardrobe_cold_ward",
			"label": "御寒保暖 +%.0f%%" % cold_r,
			"remaining_s": -1.0,
			"color": Color("#8de1cf"),
		})
	if rain_r >= 50.0:
		buffs.append({
			"id": "wardrobe_rain_ward",
			"label": "油布防雨 +%.0f%%" % rain_r,
			"remaining_s": -1.0,
			"color": Color("#4a9eb8"),
		})
	if tier == "light":
		buffs.append({
			"id": "wardrobe_light_load",
			"label": "轻装疾行",
			"remaining_s": -1.0,
			"color": Color("#5fa87c"),
		})
	elif tier == "heavy":
		buffs.append({
			"id": "wardrobe_heavy_load",
			"label": "重负 %.1fkg" % float(st.get("encumbrance_kg", 0.0)),
			"remaining_s": -1.0,
			"color": Color("#ff855e"),
		})
	return buffs


func get_wardrobe_snapshot() -> Dictionary:
	var fitter_summary: Dictionary = {}
	if _wearable_fitter != null and is_instance_valid(_wearable_fitter):
		fitter_summary = _wearable_fitter.get_equipped_summary()
	return {
		"schema": "seed_wardrobe_1p_sync_v1",
		"schema_version": SCHEMA_VERSION,
		"style_id": V7_STYLE_ID,
		"canonical_v7": true,
		"v7_hand_pitch_m": V7_HAND_PITCH_M,
		"legacy_prism_fallback_active": false,
		"attached": _attached,
		"sync_revision": _sync_revision,
		"equipped_slots": _equipped_slots.duplicate(true),
		"glove_style": _active_glove_style,
		"environmental_wetness": snappedf(_environmental_wetness, 0.001),
		"wetness_01": snappedf(_environmental_wetness, 0.001),
		"fp_sync_mode": _fp_last_sync_mode,
		"fp_synced_mesh_count": _fp_synced_mesh_count,
		"tp_synced_skin_mesh_count": _tp_synced_skin_mesh_count,
		"fp_material_overrides": _active_fp_overrides.duplicate(true),
		"skin_state": get_skin_tone_state(),
		"weapon_state": get_weapon_sync_state(),
		"slot_dye_overrides": _slot_dye_overrides.duplicate(true),
		"equipment_stats": _active_stats.duplicate(true),
		"xpbd_cape_config": _active_cape_config.duplicate(true),
		"xpbd_cape_audit": _last_cape_audit.duplicate(true),
		"wearable_fitter_summary": fitter_summary,
	}


func get_v7_1p_sync_status() -> Dictionary:
	var hands_root: Node3D = _find_fp_hands_root()
	return {
		"canonical_v7": true,
		"style_id": V7_STYLE_ID,
		"body_pitch_m": V7_BODY_PITCH_M,
		"hand_pitch_m": V7_HAND_PITCH_M,
		"cgrip_gloves_supported": true,
		"cgrip_glove_catalog_count": Wardrobe.V7_CGRIP_GLOVE_CATALOG.size(),
		"legacy_prism_fallback_active": false,
		"glove_style": _active_glove_style,
		"equipped_glove_id": str(_equipped_slots.get("glove", "glove_none")),
		"fp_hands_bound": hands_root != null and is_instance_valid(hands_root),
		"fp_sync_mode": _fp_last_sync_mode,
	}


## Live 6-channel 1P vs 3P parity report inspecting actual mounted 1P & 3P materials/sockets.
func get_1p_3p_parity_report() -> Dictionary:
	var ovr: Dictionary = _active_fp_overrides if not _active_fp_overrides.is_empty() else compute_effective_fp_overrides()
	var skin_st: Dictionary = get_skin_tone_state()
	var br_l: Dictionary = ovr.get("bracer_left", {}) as Dictionary
	var br_r: Dictionary = ovr.get("bracer_right", {}) as Dictionary
	var fp_held: Dictionary = {}
	if _player_controller != null and is_instance_valid(_player_controller) and _player_controller.has_method("get_held_equipment_state"):
		fp_held = _player_controller.call("get_held_equipment_state") as Dictionary
	var tp_weapons: Dictionary = get_3p_weapon_mount_state()

	# Inspect live 3P mounted garment colors for direct verification
	var tp_slot_materials: Dictionary = {}
	for slot_k: String in VALID_SLOTS:
		var nodes_raw: Variant = _managed_3p_nodes.get(slot_k, [])
		if nodes_raw is Array:
			var slot_items: Array[Dictionary] = []
			for n_raw: Variant in (nodes_raw as Array):
				if n_raw is Node3D and is_instance_valid(n_raw):
					var n3: Node3D = n_raw as Node3D
					slot_items.append({
						"name": n3.name,
						"garment_id": str(n3.get_meta("garment_id", "")),
						"mount_slot": str(n3.get_meta("mount_slot", "")),
						"bracer_side": str(n3.get_meta("bracer_side", "")),
						"bracer_role": str(n3.get_meta("bracer_role", "")),
						"synced_primary_hex": str(n3.get_meta("synced_primary_hex", "")),
						"synced_accent_hex": str(n3.get_meta("synced_accent_hex", "")),
						"synced_roughness": float(n3.get_meta("synced_roughness", -1.0)),
						"synced_clearcoat": float(n3.get_meta("synced_clearcoat", -1.0)),
						"wetness_01": float(n3.get_meta("wetness_01", 0.0)),
					})
			tp_slot_materials[slot_k] = slot_items

	var skin_1p_hex: String = str(skin_st.get("effective_skin_hex", ""))
	var skin_3p_hex: String = str(_avatar_root.get_meta("appearance_skin_hex", skin_1p_hex)) if (_avatar_root != null and is_instance_valid(_avatar_root)) else skin_1p_hex
	var wet_1p: float = snappedf(_environmental_wetness, 0.001)
	var wet_3p: float = float(_avatar_root.get_meta("wardrobe_wetness_01", wet_1p)) if (_avatar_root != null and is_instance_valid(_avatar_root)) else wet_1p
	var sleeve_hex: String = str(ovr.get("sleeve_primary_hex", ""))
	var fp_pose_s: String = str(fp_held.get("hand_pose", str(_weapon_state.get("hand_pose", "open_idle"))))
	var w_pose_s: String = str(_weapon_state.get("hand_pose", "open_idle"))
	var ch1_ok: bool = (not skin_1p_hex.is_empty()) and (skin_1p_hex == skin_3p_hex)
	var ch2_ok: bool = not sleeve_hex.is_empty()
	var ch3_ok: bool = (not br_l.is_empty()) and (not br_r.is_empty())
	var ch4_ok: bool = VALID_GLOVE_STYLES.has(_active_glove_style)
	var ch5_ok: bool = (fp_pose_s == w_pose_s)
	var ch6_ok: bool = is_equal_approx(wet_1p, wet_3p)

	return {
		"schema": "seed_wardrobe_1p_3p_parity_v2",
		"sync_revision": _sync_revision,
		"all_6_channels_synced": ch1_ok and ch2_ok and ch3_ok and ch4_ok and ch5_ok and ch6_ok,
		"channel_status": {
			"skin": ch1_ok,
			"sleeve_cuff": ch2_ok,
			"bracer_lr": ch3_ok,
			"glove": ch4_ok,
			"equipment_instance": ch5_ok,
			"wetness": ch6_ok,
		},
		"channels": {
			"skin": {
				"1p_hex": skin_1p_hex,
				"1p_linear": skin_st.get("effective_skin_linear", []),
				"3p_hex": skin_3p_hex,
				"3p_linear": _avatar_root.get_meta("appearance_skin_linear", skin_st.get("effective_skin_linear", [])) if (_avatar_root != null and is_instance_valid(_avatar_root)) else skin_st.get("effective_skin_linear", []),
				"override_active": _skin_override_active,
				"palette_id": _skin_palette_id,
				"synced_3p_skin_meshes": _tp_synced_skin_mesh_count,
			},
			"sleeve_cuff": {
				"torso_item_id": str(_equipped_slots.get("torso", "")),
				"cuff_style": str(ovr.get("cuff_style", "tailored")),
				"1p_primary_hex": sleeve_hex,
				"1p_secondary_hex": str(ovr.get("sleeve_secondary_hex", "")),
				"1p_trim_hex": str(ovr.get("trim_hex", "")),
				"3p_torso_mounts": tp_slot_materials.get("torso", []),
			},
			"bracer_lr": {
				"bracer_item_id": str(_equipped_slots.get("bracer", "")),
				"asymmetric": bool(ovr.get("bracer_asymmetric", false)),
				"1p_left": br_l,
				"1p_right": br_r,
				"3p_bracer_mounts": tp_slot_materials.get("bracer", []),
			},
			"glove": {
				"glove_item_id": str(_equipped_slots.get("glove", "glove_none")),
				"glove_style": _active_glove_style,
				"glove_hex": str(ovr.get("glove_hex", "")),
				"glove_custom_tint": bool(ovr.get("glove_custom_tint", false)),
				"3p_glove_mounts": tp_slot_materials.get("glove", []),
			},
			"equipment_instance": {
				"1p_held": fp_held,
				"3p_sockets": tp_weapons,
				"hand_pose": w_pose_s,
				"mainhand_instance_id": str(_weapon_state.get("mainhand_instance_id", "")),
				"offhand_instance_id": str(_weapon_state.get("offhand_instance_id", "")),
			},
			"wetness": {
				"1p_wetness_01": wet_1p,
				"3p_wetness_01": wet_3p,
				"sleeve_roughness": float(ovr.get("sleeve_roughness", 0.84)),
				"sleeve_clearcoat": float(ovr.get("sleeve_clearcoat", 0.0)),
				"vambrace_wetness_gloss": float(ovr.get("vambrace_wetness_gloss", 0.0)),
				"skin_wet_roughness": float(skin_st.get("effective_skin_roughness", 0.60)),
				"skin_wet_clearcoat": float(skin_st.get("effective_skin_clearcoat", 0.0)),
			},
		},
	}


## Deterministic F5 Quick-Save payload (100% pure JSON-serializable).
func export_state() -> Dictionary:
	var fp_ovr: Dictionary = _active_fp_overrides if not _active_fp_overrides.is_empty() else compute_effective_fp_overrides()
	var stats: Dictionary = _active_stats if not _active_stats.is_empty() else compute_equipment_stats()
	return {
		"schema_version": SCHEMA_VERSION,
		"equipped_slots": _equipped_slots.duplicate(true),
		"glove_style": _active_glove_style,
		"environmental_wetness": snappedf(_environmental_wetness, 0.001),
		"fp_material_overrides": fp_ovr.duplicate(true),
		"equipment_stats": stats.duplicate(true),
		"xpbd_cape_config": _active_cape_config.duplicate(true),
		"v2_channels": {
			"skin": {
				"override_active": _skin_override_active,
				"palette_id": _skin_palette_id,
				"skin_hex": "#" + _skin_base_color.to_html(false),
				"skin_warm_hex": "#" + _skin_warm_color.to_html(false),
				"skin_shadow_hex": "#" + _skin_shadow_color.to_html(false),
				"skin_rgb": [_skin_base_color.r, _skin_base_color.g, _skin_base_color.b, _skin_base_color.a],
				"skin_warm_rgb": [_skin_warm_color.r, _skin_warm_color.g, _skin_warm_color.b, _skin_warm_color.a],
				"skin_shadow_rgb": [_skin_shadow_color.r, _skin_shadow_color.g, _skin_shadow_color.b, _skin_shadow_color.a],
			},
			"slot_dye_overrides": _slot_dye_overrides.duplicate(true),
			"explicit_side_bracers": _explicit_side_bracers.duplicate(true),
			"weapon_state": _weapon_state.duplicate(true),
			"appearance_recipe": _active_appearance_recipe.duplicate(true),
		},
	}


## Deterministic F9 Quick-Load restoration preserving equipped slots, 3P mounts,
## 1P sculpted sleeve/bracer/glove/skin/weapon/wetness overrides, and stats with 0 leaks.
func import_state(data: Dictionary) -> bool:
	if data.is_empty():
		return false
	var ver: int = int(data.get("schema_version", 0))
	if ver != SCHEMA_VERSION and ver != 2:
		return false
	var raw_slots: Variant = data.get("equipped_slots", null)
	if not (raw_slots is Dictionary):
		return false

	var next_slots: Dictionary = DEFAULT_EQUIPPED_SLOTS.duplicate(true)
	var slots_dict: Dictionary = raw_slots as Dictionary
	for slot: String in VALID_SLOTS:
		if slots_dict.has(slot):
			var resolved: String = _resolve_garment_id_instance(str(slots_dict[slot]), slot)
			if resolved.is_empty():
				return false
			next_slots[slot] = resolved

	_equipped_slots = next_slots
	_environmental_wetness = clampf(float(data.get("environmental_wetness", 0.0)), 0.0, 1.0)

	# Restore optional v2 channel state cleanly (legacy v1 payloads reset v2 overrides cleanly)
	_skin_override_active = false
	_skin_palette_id = ""
	_skin_base_color = DEFAULT_SKIN_BASE_COLOR
	_skin_warm_color = DEFAULT_SKIN_WARM_COLOR
	_skin_shadow_color = DEFAULT_SKIN_SHADOW_COLOR
	_slot_dye_overrides.clear()
	_explicit_side_bracers.clear()
	_active_appearance_recipe.clear()

	var v2_raw: Variant = data.get("v2_channels", null)
	if v2_raw is Dictionary:
		var v2: Dictionary = v2_raw as Dictionary
		var skin_raw: Variant = v2.get("skin", null)
		if skin_raw is Dictionary:
			var sk: Dictionary = skin_raw as Dictionary
			_skin_override_active = bool(sk.get("override_active", false))
			_skin_palette_id = str(sk.get("palette_id", ""))
			if _skin_override_active:
				_skin_base_color = _arr_to_color(sk.get("skin_rgb", null), _parse_hex_or_color(sk.get("skin_hex", null), DEFAULT_SKIN_BASE_COLOR))
				_skin_warm_color = _arr_to_color(sk.get("skin_warm_rgb", null), _parse_hex_or_color(sk.get("skin_warm_hex", null), DEFAULT_SKIN_WARM_COLOR))
				_skin_shadow_color = _arr_to_color(sk.get("skin_shadow_rgb", null), _parse_hex_or_color(sk.get("skin_shadow_hex", null), DEFAULT_SKIN_SHADOW_COLOR))
		var dye_raw: Variant = v2.get("slot_dye_overrides", null)
		if dye_raw is Dictionary:
			_slot_dye_overrides = (dye_raw as Dictionary).duplicate(true)
		var sb_raw: Variant = v2.get("explicit_side_bracers", null)
		if sb_raw is Dictionary:
			_explicit_side_bracers = (sb_raw as Dictionary).duplicate(true)
		var rec_raw: Variant = v2.get("appearance_recipe", null)
		if rec_raw is Dictionary:
			_active_appearance_recipe = (rec_raw as Dictionary).duplicate(true)
		var w_raw: Variant = v2.get("weapon_state", null)
		if w_raw is Dictionary:
			var wd: Dictionary = w_raw as Dictionary
			var mh_id: String = str(wd.get("mainhand_item_id", "")).strip_edges()
			if not mh_id.is_empty():
				equip_weapon_instance(
					mh_id,
					str(wd.get("mainhand_instance_id", "")),
					str(wd.get("mainhand_weapon_class", "")),
					str(wd.get("offhand_item_id", "")),
					str(wd.get("offhand_instance_id", "")),
					str(wd.get("offhand_weapon_class", ""))
				)

	sync_all(false)
	return true


# ============================================================================
# Internal 3P WearableFitter + XpbdClothCollider + Weapon Socket + Skin Sync
# ============================================================================

func _sync_all_3p_mounts() -> void:
	if _wearable_fitter == null or not is_instance_valid(_wearable_fitter):
		return
	if _avatar_root == null or not is_instance_valid(_avatar_root):
		return

	_syncing_3p = true
	for slot: String in VALID_SLOTS:
		_sync_single_3p_slot(slot)
	_syncing_3p = false


func _sync_single_3p_slot(slot: String) -> void:
	_clear_managed_3p_slot(slot)

	var item_id: String = str(_equipped_slots.get(slot, ""))
	var spec: Dictionary = _lookup_garment_spec(item_id)
	if spec.is_empty():
		return
	var mount_slots: Array = spec.get("mount_slots", []) as Array
	if mount_slots.is_empty() and not (slot == "bracer" and not _explicit_side_bracers.is_empty()):
		return
	if mount_slots.is_empty() and slot == "bracer":
		mount_slots = ["forearm_l", "forearm_r"]

	var ovr: Dictionary = _active_fp_overrides if not _active_fp_overrides.is_empty() else compute_effective_fp_overrides()
	var body_radius: float = float(spec.get("body_radius", 0.28))
	var catalog_id: String = str(spec.get("catalog_entry_id", "")).strip_edges()
	var dims: Vector3 = _arr_to_vec3(spec.get("fallback_dims", null), Vector3(0.48, 0.56, 0.28))
	var primary_col: Color = _arr_to_color(spec.get("primary_color", null), Color(0.24, 0.34, 0.50, 1.0))
	var accent_col: Color = _arr_to_color(spec.get("accent_color", null), Color(0.84, 0.68, 0.28, 1.0))
	var fp_ovr: Dictionary = spec.get("fp_override", {}) as Dictionary
	var mat_rough: float = float(fp_ovr.get("vambrace_roughness", fp_ovr.get("sleeve_roughness", 0.80)))
	var mat_metal: float = float(fp_ovr.get("vambrace_metallic", fp_ovr.get("sleeve_metallic", 0.04)))
	var trim_rough: float = float(ovr.get("trim_roughness", 0.28))
	var trim_metal: float = float(ovr.get("trim_metallic", 0.86))

	# Pull effective dyed + wet colors for exact 1P/3P parity
	if slot == "torso":
		primary_col = _arr_to_color(ovr.get("sleeve_primary_tint", null), primary_col)
		accent_col = _arr_to_color(ovr.get("trim_tint", null), accent_col)
		mat_rough = float(ovr.get("sleeve_roughness", mat_rough))
		mat_metal = float(ovr.get("sleeve_metallic", mat_metal))
	elif slot == "glove":
		primary_col = _arr_to_color(ovr.get("glove_tint", null), primary_col)
		accent_col = _arr_to_color(ovr.get("glove_accent_tint", null), accent_col)
		mat_rough = float(ovr.get("glove_roughness", 0.66))
		mat_metal = float(ovr.get("glove_metallic", 0.05))
	elif slot == "cloak":
		var cloak_dye: Dictionary = _slot_dye_overrides.get("cloak", {}) as Dictionary
		if cloak_dye.has("primary"):
			primary_col = _parse_hex_or_color(cloak_dye["primary"], primary_col)
		elif cloak_dye.has("secondary"):
			primary_col = _parse_hex_or_color(cloak_dye["secondary"], primary_col)
		if cloak_dye.has("fur"):
			accent_col = _parse_hex_or_color(cloak_dye["fur"], accent_col)
		elif cloak_dye.has("accent"):
			accent_col = _parse_hex_or_color(cloak_dye["accent"], accent_col)
		var cw: Dictionary = _compute_wet_surface_params(primary_col, mat_rough, mat_metal, 0.0, _environmental_wetness, true)
		primary_col = cw["albedo"] as Color
		mat_rough = float(cw["roughness"])

	var spawned: Array[Node3D] = []
	for mslot_raw: Variant in mount_slots:
		var mslot: String = str(mslot_raw)
		var side_tag: String = "L" if (mslot.ends_with("_l") or mslot.ends_with(".L")) else ("R" if (mslot.ends_with("_r") or mslot.ends_with(".R")) else "")
		var piece_item_id: String = item_id
		var piece_dims: Vector3 = dims
		var piece_primary: Color = primary_col
		var piece_accent: Color = accent_col
		var piece_rough: float = mat_rough
		var piece_metal: float = mat_metal
		var piece_clearcoat: float = float(ovr.get("sleeve_clearcoat", 0.0)) if slot == "torso" else (float(ovr.get("glove_clearcoat", 0.0)) if slot == "glove" else 0.0)
		var piece_role: String = ""
		var piece_perch_ridge: bool = false

		if slot == "bracer":
			var br_prof: Dictionary = (ovr.get("bracer_left", {}) as Dictionary) if side_tag == "L" else (ovr.get("bracer_right", {}) as Dictionary)
			if not br_prof.is_empty():
				var explicit_side_id: String = str(br_prof.get("item_id", "")).strip_edges()
				if not explicit_side_id.is_empty():
					piece_item_id = explicit_side_id
				piece_primary = _arr_to_color(br_prof.get("tint", null), piece_primary)
				piece_accent = _arr_to_color(br_prof.get("trim_tint", null), piece_accent)
				piece_rough = float(br_prof.get("roughness", piece_rough))
				piece_metal = float(br_prof.get("metallic", piece_metal))
				piece_clearcoat = float(br_prof.get("wetness_gloss", 0.0))
				trim_rough = float(br_prof.get("trim_roughness", trim_rough))
				trim_metal = float(br_prof.get("trim_metallic", trim_metal))
				piece_dims = _arr_to_vec3(br_prof.get("dims", null), piece_dims)
				piece_role = str(br_prof.get("role", "standard_bracer"))
				piece_perch_ridge = bool(br_prof.get("perch_ridge", false))

		var g_node: Node3D = null
		if not catalog_id.is_empty():
			g_node = _try_hydrate_catalog_3p_garment(catalog_id, piece_item_id, mslot)
		if g_node == null:
			g_node = _build_sculpted_3p_garment_node(
				piece_item_id,
				mslot,
				piece_dims,
				piece_primary,
				piece_accent,
				piece_rough,
				piece_metal,
				trim_rough,
				trim_metal,
				piece_clearcoat,
				piece_perch_ridge
			)
		g_node.set_meta("garment_id", piece_item_id)
		g_node.set_meta("wardrobe_slot", slot)
		g_node.set_meta("mount_slot", mslot)
		g_node.set_meta("bracer_side", side_tag)
		g_node.set_meta("bracer_role", piece_role)
		g_node.set_meta("perch_ridge", piece_perch_ridge)
		g_node.set_meta("synced_primary_hex", "#" + piece_primary.to_html(false))
		g_node.set_meta("synced_accent_hex", "#" + piece_accent.to_html(false))
		g_node.set_meta("synced_roughness", snappedf(piece_rough, 0.001))
		g_node.set_meta("synced_clearcoat", snappedf(piece_clearcoat, 0.001))
		g_node.set_meta("wetness_01", snappedf(_environmental_wetness, 0.001))
		g_node.set_meta("wardrobe_sync_managed", true)
		_wearable_fitter.fit_wearable(_avatar_root, mslot, g_node, body_radius, piece_item_id)
		spawned.append(g_node)

	_managed_3p_nodes[slot] = spawned


func _try_hydrate_catalog_3p_garment(catalog_id: String, garment_id: String, mount_slot: String) -> Node3D:
	if _hydrator == null:
		return null
	var candidate_paths: Array[String] = [
		"res://assets/catalog/%s.glb" % catalog_id,
		"res://assets/m1_samples/%s.glb" % catalog_id,
	]
	var found_glb: String = ""
	for p: String in candidate_paths:
		if FileAccess.file_exists(p) or FileAccess.file_exists(ProjectSettings.globalize_path(p)) or ResourceLoader.exists(p):
			found_glb = p
			break
	if found_glb.is_empty():
		return null

	var hres: Dictionary = _hydrator.hydrate_asset(catalog_id, null, Transform3D.IDENTITY, {
		"glb_path": found_glb,
		"collision": false,
		"dynamic_body": true,
		"as_creature": false,
		"node_name": "Wardrobe3P_%s_%s" % [mount_slot, garment_id],
	})
	var hnode: Variant = hres.get("node", null)
	if bool(hres.get("ok", false)) and hnode is Node3D and str(hres.get("hydrated_from", "fallback")) != "fallback":
		var n3: Node3D = hnode as Node3D
		n3.set_meta("hydrated_from", str(hres.get("hydrated_from", "catalog")))
		n3.set_meta("glb_path", found_glb)
		return n3
	if hnode is Node and is_instance_valid(hnode):
		(hnode as Node).free()
	return null


## Updates mounted 3P garment materials in-place (on wetness or dye updates without rebuilding nodes).
func _sync_3p_garment_materials(overrides: Dictionary) -> void:
	for slot: String in VALID_SLOTS:
		var nodes_raw: Variant = _managed_3p_nodes.get(slot, null)
		if not (nodes_raw is Array):
			continue
		for n_raw: Variant in (nodes_raw as Array):
			if not (n_raw is Node3D) or not is_instance_valid(n_raw):
				continue
			var n3: Node3D = n_raw as Node3D
			var side_tag: String = str(n3.get_meta("bracer_side", ""))
			var primary_col: Color = Color.WHITE
			var accent_col: Color = Color.WHITE
			var rough_v: float = 0.80
			var metal_v: float = 0.04
			var cc_v: float = 0.0
			var tr_rough: float = float(overrides.get("trim_roughness", 0.28))
			var tr_metal: float = float(overrides.get("trim_metallic", 0.88))

			match slot:
				"torso":
					primary_col = _arr_to_color(overrides.get("sleeve_primary_tint", null), Color(0.165, 0.263, 0.400, 1.0))
					accent_col = _arr_to_color(overrides.get("trim_tint", null), Color(0.898, 0.733, 0.322, 1.0))
					rough_v = float(overrides.get("sleeve_roughness", 0.84))
					metal_v = float(overrides.get("sleeve_metallic", 0.02))
					cc_v = float(overrides.get("sleeve_clearcoat", 0.0))
				"bracer":
					var bp: Dictionary = (overrides.get("bracer_left", {}) as Dictionary) if side_tag == "L" else (overrides.get("bracer_right", {}) as Dictionary)
					primary_col = _arr_to_color(bp.get("tint", overrides.get("vambrace_tint", null)), Color(0.424, 0.243, 0.137, 1.0))
					accent_col = _arr_to_color(bp.get("trim_tint", overrides.get("trim_tint", null)), Color(0.831, 0.643, 0.243, 1.0))
					rough_v = float(bp.get("roughness", overrides.get("vambrace_roughness", 0.72)))
					metal_v = float(bp.get("metallic", overrides.get("vambrace_metallic", 0.04)))
					cc_v = float(bp.get("wetness_gloss", overrides.get("vambrace_wetness_gloss", 0.0)))
					tr_rough = float(bp.get("trim_roughness", tr_rough))
					tr_metal = float(bp.get("trim_metallic", tr_metal))
				"glove":
					primary_col = _arr_to_color(overrides.get("glove_tint", null), Color(0.176, 0.157, 0.169, 1.0))
					accent_col = _arr_to_color(overrides.get("glove_accent_tint", null), Color(0.659, 0.486, 0.259, 1.0))
					rough_v = float(overrides.get("glove_roughness", 0.66))
					metal_v = float(overrides.get("glove_metallic", 0.05))
					cc_v = float(overrides.get("glove_clearcoat", 0.0))
				"cloak":
					var cid: String = str(_equipped_slots.get("cloak", "cloak_none"))
					var cspec: Dictionary = _lookup_garment_spec(cid)
					var dry_c: Color = _arr_to_color(cspec.get("primary_color", null), Color(0.18, 0.28, 0.44, 1.0))
					var dry_a: Color = _arr_to_color(cspec.get("accent_color", null), Color(0.898, 0.733, 0.322, 1.0))
					var cdye: Dictionary = _slot_dye_overrides.get("cloak", {}) as Dictionary
					if cdye.has("primary"):
						dry_c = _parse_hex_or_color(cdye["primary"], dry_c)
					if cdye.has("fur"):
						dry_a = _parse_hex_or_color(cdye["fur"], dry_a)
					elif cdye.has("accent"):
						dry_a = _parse_hex_or_color(cdye["accent"], dry_a)
					var cw: Dictionary = _compute_wet_surface_params(dry_c, 0.84, 0.02, 0.0, _environmental_wetness, true)
					var aw: Dictionary = _compute_wet_surface_params(dry_a, 0.78, 0.04, 0.0, _environmental_wetness, true)
					primary_col = cw["albedo"] as Color
					accent_col = aw["albedo"] as Color
					rough_v = float(cw["roughness"])
					metal_v = 0.02
					cc_v = float(cw["clearcoat"])

			n3.set_meta("synced_primary_hex", "#" + primary_col.to_html(false))
			n3.set_meta("synced_accent_hex", "#" + accent_col.to_html(false))
			n3.set_meta("synced_roughness", snappedf(rough_v, 0.001))
			n3.set_meta("synced_clearcoat", snappedf(cc_v, 0.001))
			n3.set_meta("wetness_01", snappedf(_environmental_wetness, 0.001))

			var stack: Array[Node] = [n3]
			while not stack.is_empty():
				var cur: Node = stack.pop_back()
				if cur is MeshInstance3D:
					var mi: MeshInstance3D = cur as MeshInstance3D
					var mat: Material = mi.material_override
					if mat == null and mi.mesh != null and mi.mesh.get_surface_count() > 0:
						mat = mi.get_active_material(0)
					if mat is ShaderMaterial:
						var sm: ShaderMaterial = mat as ShaderMaterial
						sm.set_shader_parameter("wetness_factor", _environmental_wetness)
						mi.set_instance_shader_parameter("instance_wetness", _environmental_wetness)
					elif mat is StandardMaterial3D:
						var std: StandardMaterial3D = mat as StandardMaterial3D
						var is_trim_part: bool = str(mi.get_meta("garment_part", "")) == "trim"
						if is_trim_part:
							var tr_cc: float = float(overrides.get("trim_clearcoat", clampf(_environmental_wetness * 0.55, 0.0, 1.0)))
							std.albedo_color = accent_col
							std.roughness = clampf(tr_rough, 0.04, 1.0)
							std.metallic = clampf(tr_metal, 0.0, 1.0)
							std.clearcoat_enabled = tr_cc > 0.01
							std.clearcoat = clampf(tr_cc, 0.0, 1.0)
							std.clearcoat_roughness = lerpf(0.28, 0.05, clampf(maxf(tr_cc, _environmental_wetness), 0.0, 1.0))
						else:
							std.albedo_color = primary_col
							std.roughness = clampf(rough_v, 0.04, 1.0)
							std.metallic = clampf(metal_v, 0.0, 1.0)
							std.clearcoat_enabled = cc_v > 0.01
							std.clearcoat = clampf(cc_v, 0.0, 1.0)
							std.clearcoat_roughness = lerpf(0.28, 0.05, clampf(maxf(cc_v, _environmental_wetness), 0.0, 1.0))
						std.set_meta("wetness_01", snappedf(_environmental_wetness, 0.001))
						std.set_meta("synced_hex", "#" + std.albedo_color.to_html(false))
					mi.set_meta("wetness_01", snappedf(_environmental_wetness, 0.001))
				for ch: Node in cur.get_children():
					stack.append(ch)


## Builds a sculpted multi-faceted ArrayMesh 3P garment piece (ZERO BoxMesh!)
## with separated Body & Trim MeshInstances so StandardMaterial3D albedo/roughness/
## metallic/clearcoat match 1P hands/sleeves/bracers/gloves 1:1.
func _build_sculpted_3p_garment_node(
	garment_id: String,
	mount_slot: String,
	dims: Vector3,
	primary_col: Color,
	accent_col: Color,
	roughness_val: float,
	metallic_val: float,
	trim_rough_val: float = 0.28,
	trim_metal_val: float = 0.86,
	clearcoat_val: float = 0.0,
	perch_ridge: bool = false
) -> Node3D:
	var root := Node3D.new()
	root.name = "Wardrobe3P_%s_%s" % [mount_slot, garment_id]

	var st_body := SurfaceTool.new()
	st_body.begin(Mesh.PRIMITIVE_TRIANGLES)
	var st_trim := SurfaceTool.new()
	st_trim.begin(Mesh.PRIMITIVE_TRIANGLES)

	var neutral_hi := Color(1.0, 1.0, 1.0, 1.0)
	var neutral_lo := Color(0.86, 0.86, 0.86, 1.0)

	var is_bracer: bool = mount_slot.begins_with("forearm") or mount_slot.begins_with("bracer") or mount_slot.begins_with("vambrace")
	var is_glove: bool = mount_slot.begins_with("glove") or mount_slot.begins_with("gauntlet") or mount_slot.begins_with("hand")
	var is_cloak: bool = mount_slot == "cloak" or mount_slot == "cape"

	if is_glove:
		var side_g: String = "L" if mslot_is_left(mount_slot) else "R"
		var glove_mesh: ArrayMesh = Wardrobe.build_v7_cgrip_glove_mesh(
			side_g,
			garment_id if Wardrobe.is_v7_cgrip_glove(garment_id) else "glove_fingerless_travel_leather",
			"#" + primary_col.to_html(false),
			"#" + accent_col.to_html(false)
		)
		var g_mi := MeshInstance3D.new()
		g_mi.name = "V7CGripGloveMesh_%s" % mount_slot
		g_mi.mesh = glove_mesh
		var g_mat := StandardMaterial3D.new()
		g_mat.vertex_color_use_as_albedo = true
		g_mat.albedo_color = primary_col
		g_mat.roughness = clampf(roughness_val, 0.04, 1.0)
		g_mat.metallic = clampf(metallic_val, 0.0, 1.0)
		g_mat.clearcoat_enabled = clearcoat_val > 0.01
		g_mat.clearcoat = clampf(clearcoat_val, 0.0, 1.0)
		g_mat.clearcoat_roughness = lerpf(0.28, 0.05, clampf(maxf(clearcoat_val, _environmental_wetness), 0.0, 1.0))
		g_mat.set_meta("wetness_01", snappedf(_environmental_wetness, 0.001))
		g_mat.set_meta("synced_hex", "#" + primary_col.to_html(false))
		g_mi.material_override = g_mat
		g_mi.set_meta("garment_part", "body")
		g_mi.set_meta("v7_cgrip_glove", true)
		g_mi.set_meta("v7_pitch_m", V7_HAND_PITCH_M)
		g_mi.set_meta("wetness_01", snappedf(_environmental_wetness, 0.001))
		root.add_child(g_mi)
		root.set_meta("v7_style_id", V7_STYLE_ID)
		root.set_meta("v7_cgrip_glove", true)
		root.set_meta("hydrated_from", "v7_cgrip_voxel_arraymesh")
		return root
	elif is_bracer:
		var r_top: float = maxf(0.036, dims.x * 0.50)
		var r_bot: float = maxf(0.030, dims.x * 0.42)
		var half_h: float = maxf(0.07, dims.y * 0.50)
		_append_tapered_prism(st_body, Vector3(0.0, half_h, 0.0), Vector3(0.0, -half_h, 0.0), Vector2(r_top, r_top), Vector2(r_bot, r_bot), 10, neutral_hi, neutral_lo)
		if perch_ridge:
			# Flared falconer perch-cuff lip + reinforced dorsal talon-guard ridge on left arm!
			_append_tapered_prism(st_body, Vector3(0.0, half_h * 1.08, 0.0), Vector3(0.0, half_h * 0.72, 0.0), Vector2(r_top * 1.18, r_top * 1.18), Vector2(r_top * 1.06, r_top * 1.06), 10, neutral_hi, neutral_lo)
			_append_tapered_prism(st_body, Vector3(-r_top * 0.88, half_h * 0.70, 0.01), Vector3(-r_bot * 0.88, -half_h * 0.75, 0.01), Vector2(0.014, 0.018), Vector2(0.012, 0.015), 8, neutral_hi, neutral_lo)
		# Sculpted buckle bands
		_append_tapered_prism(st_trim, Vector3(0.0, half_h * 0.48, 0.0), Vector3(0.0, half_h * 0.30, 0.0), Vector2(r_top * 1.08, r_top * 1.08), Vector2(r_top * 1.06, r_top * 1.06), 10, neutral_hi, neutral_lo)
		_append_tapered_prism(st_trim, Vector3(0.0, -half_h * 0.30, 0.0), Vector3(0.0, -half_h * 0.48, 0.0), Vector2(r_bot * 1.08, r_bot * 1.08), Vector2(r_bot * 1.06, r_bot * 1.06), 10, neutral_hi, neutral_lo)
	elif is_cloak:
		var w_top: float = maxf(0.24, dims.x * 0.82)
		var w_bot: float = maxf(0.32, dims.x * 1.12)
		var len_y: float = maxf(0.55, dims.y)
		var thick: float = maxf(0.025, dims.z * 0.50)
		_append_tapered_prism(
			st_body,
			Vector3(0.0, 0.04, -0.02),
			Vector3(0.0, 0.04 - len_y, -0.08),
			Vector2(w_top * 0.5, thick),
			Vector2(w_bot * 0.5, thick * 0.8),
			8,
			neutral_hi,
			neutral_lo
		)
		# Shoulder collar trim
		_append_tapered_prism(
			st_trim,
			Vector3(0.0, 0.07, -0.01),
			Vector3(0.0, 0.01, -0.02),
			Vector2(w_top * 0.54, thick * 1.35),
			Vector2(w_top * 0.52, thick * 1.25),
			8,
			neutral_hi,
			neutral_lo
		)
	else:
		var rx_top: float = maxf(0.18, dims.x * 0.52)
		var rz_top: float = maxf(0.12, dims.z * 0.52)
		var rx_bot: float = maxf(0.16, dims.x * 0.46)
		var rz_bot: float = maxf(0.11, dims.z * 0.48)
		var half_h: float = maxf(0.22, dims.y * 0.50)
		_append_tapered_prism(
			st_body,
			Vector3(0.0, half_h, 0.0),
			Vector3(0.0, -half_h, 0.0),
			Vector2(rx_top, rz_top),
			Vector2(rx_bot, rz_bot),
			10,
			neutral_hi,
			neutral_lo
		)
		# Collar & hem heraldic trim rings
		_append_tapered_prism(
			st_trim,
			Vector3(0.0, half_h + 0.02, 0.0),
			Vector3(0.0, half_h - 0.04, 0.0),
			Vector2(rx_top * 0.72, rz_top * 0.78),
			Vector2(rx_top * 0.80, rz_top * 0.86),
			10,
			neutral_hi,
			neutral_lo
		)
		_append_tapered_prism(
			st_trim,
			Vector3(0.0, -half_h + 0.04, 0.0),
			Vector3(0.0, -half_h - 0.01, 0.0),
			Vector2(rx_bot * 1.04, rz_bot * 1.04),
			Vector2(rx_bot * 1.06, rz_bot * 1.06),
			10,
			neutral_hi,
			neutral_lo
		)

	st_body.generate_normals()
	var mi := MeshInstance3D.new()
	mi.name = "SculptedGarmentMesh_%s" % mount_slot
	mi.mesh = st_body.commit()
	var mat := StandardMaterial3D.new()
	mat.vertex_color_use_as_albedo = true
	mat.albedo_color = primary_col
	mat.roughness = clampf(roughness_val, 0.04, 1.0)
	mat.metallic = clampf(metallic_val, 0.0, 1.0)
	mat.clearcoat_enabled = clearcoat_val > 0.01
	mat.clearcoat = clampf(clearcoat_val, 0.0, 1.0)
	mat.clearcoat_roughness = lerpf(0.28, 0.05, clampf(maxf(clearcoat_val, _environmental_wetness), 0.0, 1.0))
	mat.set_meta("wetness_01", snappedf(_environmental_wetness, 0.001))
	mat.set_meta("synced_hex", "#" + primary_col.to_html(false))
	mi.material_override = mat
	mi.set_meta("garment_part", "body")
	mi.set_meta("wetness_01", snappedf(_environmental_wetness, 0.001))
	root.add_child(mi)

	st_trim.generate_normals()
	var mi_trim := MeshInstance3D.new()
	mi_trim.name = "SculptedGarmentTrim_%s" % mount_slot
	mi_trim.mesh = st_trim.commit()
	var mat_trim := StandardMaterial3D.new()
	mat_trim.vertex_color_use_as_albedo = true
	mat_trim.albedo_color = accent_col
	mat_trim.roughness = clampf(trim_rough_val, 0.04, 1.0)
	mat_trim.metallic = clampf(trim_metal_val, 0.0, 1.0)
	mat_trim.clearcoat_enabled = _environmental_wetness > 0.01
	mat_trim.clearcoat = clampf(_environmental_wetness * 0.55, 0.0, 1.0)
	mat_trim.set_meta("wetness_01", snappedf(_environmental_wetness, 0.001))
	mat_trim.set_meta("synced_hex", "#" + accent_col.to_html(false))
	mi_trim.material_override = mat_trim
	mi_trim.set_meta("garment_part", "trim")
	mi_trim.set_meta("wetness_01", snappedf(_environmental_wetness, 0.001))
	root.add_child(mi_trim)

	root.set_meta("v7_style_id", V7_STYLE_ID)
	root.set_meta("v7_pitch_m", V7_HAND_PITCH_M if is_bracer else V7_BODY_PITCH_M)
	root.set_meta("hydrated_from", "v7_voxel_arraymesh")
	return root


static func mslot_is_left(mount_slot: String) -> bool:
	var low := mount_slot.strip_edges().to_lower()
	return low.ends_with("_l") or low.ends_with(".l") or low.contains("left")


func _append_tapered_prism(
	st: SurfaceTool,
	p0: Vector3,
	p1: Vector3,
	rad0: Vector2,
	rad1: Vector2,
	sides: int,
	col0: Color,
	col1: Color
) -> void:
	var segs: int = maxi(6, sides)
	var ring0: Array[Vector3] = []
	var ring1: Array[Vector3] = []
	for i: int in range(segs):
		var a: float = TAU * float(i) / float(segs)
		var ca: float = cos(a)
		var sa: float = sin(a)
		ring0.append(p0 + Vector3(ca * rad0.x, 0.0, sa * rad0.y))
		ring1.append(p1 + Vector3(ca * rad1.x, 0.0, sa * rad1.y))
	for i: int in range(segs):
		var nxt: int = (i + 1) % segs
		var shade: float = 0.90 + 0.10 * sin(TAU * float(i) / float(segs))
		var c0 := Color(col0.r * shade, col0.g * shade, col0.b * shade, col0.a)
		var c1 := Color(col1.r * shade, col1.g * shade, col1.b * shade, col1.a)
		st.set_color(c0); st.add_vertex(ring0[i])
		st.set_color(c0); st.add_vertex(ring0[nxt])
		st.set_color(c1); st.add_vertex(ring1[nxt])
		st.set_color(c0); st.add_vertex(ring0[i])
		st.set_color(c1); st.add_vertex(ring1[nxt])
		st.set_color(c1); st.add_vertex(ring1[i])
		st.set_color(col0.lightened(0.06)); st.add_vertex(p0)
		st.set_color(c0); st.add_vertex(ring0[nxt])
		st.set_color(c0); st.add_vertex(ring0[i])
		st.set_color(col1.darkened(0.10)); st.add_vertex(p1)
		st.set_color(c1); st.add_vertex(ring1[i])
		st.set_color(c1); st.add_vertex(ring1[nxt])


func _clear_managed_3p_slot(slot: String) -> void:
	if not _managed_3p_nodes.has(slot):
		return
	var nodes_raw: Variant = _managed_3p_nodes[slot]
	if nodes_raw is Array:
		for n_raw: Variant in (nodes_raw as Array):
			if n_raw is Node3D and is_instance_valid(n_raw):
				var n3: Node3D = n_raw as Node3D
				if _wearable_fitter != null and is_instance_valid(_wearable_fitter):
					_wearable_fitter.unfit_wearable(n3)
				if n3.get_parent() != null:
					n3.get_parent().remove_child(n3)
				if not n3.is_queued_for_deletion():
					n3.free()
	_managed_3p_nodes.erase(slot)


func _clear_all_managed_3p_nodes() -> void:
	var prev_sync: bool = _syncing_3p
	_syncing_3p = true
	var keys: Array = _managed_3p_nodes.keys()
	for k_raw: Variant in keys:
		_clear_managed_3p_slot(str(k_raw))
	_managed_3p_nodes.clear()
	_syncing_3p = prev_sync


func _rebuild_xpbd_cape_sheet() -> void:
	_active_cape_sheet.clear()
	_last_cape_audit.clear()
	var cloak_id: String = str(_equipped_slots.get("cloak", "cloak_none"))
	var cloak_spec: Dictionary = _lookup_garment_spec(cloak_id)
	if cloak_spec.is_empty():
		cloak_spec = GARMENT_REGISTRY["cloak_none"] as Dictionary
	var cfg: Dictionary = (cloak_spec.get("xpbd_cape_config", {"enabled": false}) as Dictionary).duplicate(true)
	_active_cape_config = cfg

	if not bool(cfg.get("enabled", false)):
		return
	if _avatar_root == null or not is_instance_valid(_avatar_root):
		return

	var cols: int = int(cfg.get("cols", 6))
	var rows: int = int(cfg.get("rows", 8))
	var width_m: float = float(cfg.get("width_m", 0.46))
	var length_m: float = float(cfg.get("length_m", 0.84))
	var margin_m: float = float(cfg.get("safety_margin_m", XpbdClothCollider.DEFAULT_SAFETY_MARGIN_M))
	_active_cape_sheet = XpbdClothCollider.create_cape_sheet(_avatar_root, cols, rows, width_m, length_m, margin_m)
	_cape_needs_pose_resnap = false
	_cape_was_first_person = _is_player_first_person()
	_last_cape_audit = step_cape_cloth(0.016, Vector3(0.3, 0.0, -1.2))


# ============================================================================
# Internal 3P Weapon Socket Sync (`grip.R` -> hand.R, `grip.L` -> hand.L)
# & 3P Body/Head/Hand Skin + Wetness Parity Sync
# ============================================================================

func equip_catalog_weapon(asset_id: String) -> bool:
	var profile := Armory.profile(asset_id)
	if profile.is_empty():
		return false
	var next := _third_armory.catalog_state(_weapon_state, profile)
	if not _apply_weapon_mounts(next):
		return false
	if next != _weapon_state:
		_weapon_state = next
		equipment_instance_synced.emit(get_weapon_sync_state())
	return true


func play_catalog_action(action: String, amount: float = 1.0) -> void:
	_third_armory.play(action, amount)
	step_catalog_action(0.0)


## Run after locomotion and before cloth so held objects follow this frame's hands.
func step_catalog_action(delta: float) -> void:
	_third_armory.step(_managed_3p_weapon_sockets, delta)


func _find_avatar_skeleton() -> Skeleton3D:
	if not is_instance_valid(_avatar_root):
		return null
	if _avatar_root is AvatarRig:
		return (_avatar_root as AvatarRig).skeleton
	var hero := _avatar_root.get_node_or_null("HeroAvatarRigV2") as AvatarRig
	if hero != null:
		return hero.skeleton
	if _avatar_root is Skeleton3D:
		return _avatar_root as Skeleton3D
	for skel: Skeleton3D in _avatar_root.find_children("*", "Skeleton3D", true, false):
		if skel.find_bone("hand.R") >= 0 and skel.find_bone("hand.L") >= 0:
			return skel
	return null


func _clear_all_3p_weapon_sockets() -> void:
	if not _managed_3p_weapon_sockets.is_empty():
		var skel := _find_avatar_skeleton()
		if skel != null and skel.get_parent() is AvatarRig:
			(skel.get_parent() as AvatarRig).clear_grip_pose()
	for rec: Dictionary in _managed_3p_weapon_sockets.values():
		if is_instance_valid(rec.anchor):
			if is_instance_valid(rec.node) and _hydrator != null:
				_hydrator.release_hydrated_hierarchy(rec.node)
			rec.anchor.free()
	_managed_3p_weapon_sockets.clear()
	_third_armory.play("cancel", 0.0)


func _sync_3p_weapon_sockets() -> void:
	if not _apply_weapon_mounts(_weapon_state):
		_clear_all_3p_weapon_sockets()


func _apply_weapon_mounts(state: Dictionary) -> bool:
	var skel := _find_avatar_skeleton()
	if skel == null or _hydrator == null:
		return false
	var requests: Array[Dictionary] = []
	var main_id: String = state.get("catalog_weapon_id", state.mainhand_item_id)
	var main := _third_armory.resolve(main_id)
	var side := "R"
	if not main.is_empty():
		side = "L" if main.primary_side == "left" else "R"
		requests.append({"profile": main, "side": side, "off": false})
		if main.kind == "dual_blades":
			requests.append({"profile": main, "side": "L", "off": false, "secondary": true})
	elif main_id not in ["empty", "", "none"]:
		return false
	var off_id: String = state.offhand_item_id
	if off_id not in ["empty", "", "none"] and requests.size() < 2 and main.get("hand", "one") == "one":
		var off := _third_armory.resolve(off_id)
		if off.is_empty():
			return false
		requests.append({"profile": off, "side": "L" if side == "R" else "R", "off": true})

	# Player emits multiple signals per swap. Garment and wetness updates must
	# not reload geometry, interrupt a continuous draw or lose an instance ID.
	var same := requests.size() == _managed_3p_weapon_sockets.size()
	for req in requests:
		var current: Dictionary = _managed_3p_weapon_sockets.get("grip." + str(req.side), {})
		same = same and is_instance_valid(current.get("anchor")) and current.anchor.get_parent() == skel and current.profile.id == req.profile.id
	if not same:
		var prepared := {}
		for req in requests:
			var staged := _third_armory.prepare(_hydrator, skel, req.profile, req.side, req.get("secondary", false))
			if staged.is_empty():
				for rec: Dictionary in prepared.values():
					rec.anchor.free()
				return false
			prepared[staged.socket_id] = staged
		_clear_all_3p_weapon_sockets()
		_managed_3p_weapon_sockets = prepared
		for staged: Dictionary in prepared.values():
			skel.add_child(staged.anchor)
		_sync_3p_weapon_wetness()
	for req in requests:
		var rec: Dictionary = _managed_3p_weapon_sockets["grip." + str(req.side)]
		var prefix := "offhand_" if req.off else "mainhand_"
		rec.item_id = state[prefix + "item_id"]
		rec.instance_id = state[prefix + "instance_id"]
		rec.weapon_class = state[prefix + "weapon_class"]
		rec.hand_pose = state.hand_pose
		rec.node.set_meta("item_id", rec.item_id)
		rec.node.set_meta("item_instance_id", rec.instance_id)
		rec.node.set_meta("weapon_class", rec.weapon_class)
		rec.node.set_meta("hand_pose", rec.hand_pose)
	step_catalog_action(0.0)
	return true


func _sync_3p_weapon_wetness() -> void:
	for sk_raw: Variant in _managed_3p_weapon_sockets.keys():
		var rec: Dictionary = _managed_3p_weapon_sockets[sk_raw] as Dictionary
		var w_node: Variant = rec.get("node", null)
		if not (w_node is Node3D) or not is_instance_valid(w_node):
			continue
		var n3: Node3D = w_node as Node3D
		n3.set_meta("wetness_01", snappedf(_environmental_wetness, 0.001))
		var stack: Array[Node] = [n3]
		while not stack.is_empty():
			var cur: Node = stack.pop_back()
			if cur is MeshInstance3D:
				var mi: MeshInstance3D = cur as MeshInstance3D
				mi.set_meta("wetness_01", snappedf(_environmental_wetness, 0.001))
				if mi.mesh == null:
					continue
				for surface in mi.mesh.get_surface_count():
					var mat := mi.get_active_material(surface)
					if mat is ShaderMaterial:
						# Hydrated meshes share atlas materials. Isolate the uniform
						# without copying texture resources or tinting another wielder.
						var atlas := mat as ShaderMaterial
						if not atlas.has_meta("weapon_wetness_local"):
							atlas = atlas.duplicate(false) as ShaderMaterial
							atlas.set_meta("weapon_wetness_local", true)
							mi.set_surface_override_material(surface, atlas)
						atlas.set_shader_parameter("wetness_factor", _environmental_wetness)
						continue
					if not mat is StandardMaterial3D:
						continue
					var std := mat as StandardMaterial3D
					if not std.has_meta("dry_albedo"):
						std = std.duplicate(false) as StandardMaterial3D
						std.set_meta("dry_albedo", std.albedo_color)
						std.set_meta("dry_roughness", std.roughness)
						std.set_meta("dry_metallic", std.metallic)
						mi.set_surface_override_material(surface, std)
					var dry_c: Color = std.get_meta("dry_albedo", std.albedo_color) as Color
					var dry_r: float = float(std.get_meta("dry_roughness", std.roughness))
					var dry_m: float = float(std.get_meta("dry_metallic", std.metallic))
					var wp: Dictionary = _compute_wet_surface_params(dry_c, dry_r, dry_m, 0.0, _environmental_wetness, dry_m < 0.3)
					std.albedo_color = wp["albedo"] as Color
					std.roughness = float(wp["roughness"])
					std.clearcoat_enabled = float(wp["clearcoat"]) > 0.01
					std.clearcoat = float(wp["clearcoat"])
					std.clearcoat_roughness = float(wp["clearcoat_roughness"])
					std.set_meta("wetness_01", snappedf(_environmental_wetness, 0.001))
			for ch: Node in cur.get_children():
				stack.append(ch)


## Synchronizes living skin tone (Channel 1) and environmental wetness (Channel 6)
## onto 3P avatar head/hands/body meshes (both StandardMaterial3D and voxel_atlas ShaderMaterial).
func _sync_3p_avatar_skin_and_wetness(overrides: Dictionary) -> void:
	_tp_synced_skin_mesh_count = 0
	if _avatar_root == null or not is_instance_valid(_avatar_root):
		return

	var skin_st: Dictionary = get_skin_tone_state()
	var eff_skin_col: Color = _arr_to_color(skin_st.get("effective_skin_srgb", null), _skin_base_color)
	var eff_skin_rough: float = float(skin_st.get("effective_skin_roughness", 0.60))
	var eff_skin_cc: float = float(skin_st.get("effective_skin_clearcoat", 0.0))

	_avatar_root.set_meta("appearance_skin_state", skin_st.duplicate(true))
	_avatar_root.set_meta("appearance_skin_hex", str(skin_st.get("effective_skin_hex", "")))
	_avatar_root.set_meta("appearance_skin_linear", skin_st.get("effective_skin_linear", []))
	_avatar_root.set_meta("wardrobe_wetness_01", snappedf(_environmental_wetness, 0.001))

	var stack: Array[Node] = [_avatar_root]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur != _avatar_root and (bool(cur.get_meta("wardrobe_sync_managed", false)) or bool(cur.get_meta("weapon_socket_managed", false))):
			continue
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			var iid: int = mi.get_instance_id()
			var active_mat: Material = mi.material_override
			if active_mat == null and mi.mesh != null and mi.mesh.get_surface_count() > 0:
				active_mat = mi.get_active_material(0)

			if active_mat is ShaderMaterial:
				var sm: ShaderMaterial = _tp_skin_mats.get(iid, null) as ShaderMaterial
				if sm == null and (_skin_override_active or _environmental_wetness > 0.001):
					var base_sm: ShaderMaterial = active_mat as ShaderMaterial
					var w_shader: Shader = _get_or_build_fp_wardrobe_shader(base_sm.shader)
					if w_shader != null:
						if not _tp_orig_materials.has(iid):
							_tp_orig_materials[iid] = mi.material_override
						sm = base_sm.duplicate(false) as ShaderMaterial
						sm.shader = w_shader
						_tp_skin_mats[iid] = sm
						mi.material_override = sm
				if sm != null:
					sm.set_shader_parameter("skin_override_enabled", _skin_override_active)
					sm.set_shader_parameter("skin_living_tint", _skin_base_color)
					sm.set_shader_parameter("skin_warm_tint", _skin_warm_color)
					sm.set_shader_parameter("skin_shadow_tint", _skin_shadow_color)
					sm.set_shader_parameter("wetness_factor", _environmental_wetness)
					mi.set_instance_shader_parameter("instance_wetness", _environmental_wetness)
					sm.set_meta("appearance_skin_hex", str(skin_st.get("effective_skin_hex", "")))
					sm.set_meta("appearance_skin_linear", skin_st.get("effective_skin_linear", []))
					sm.set_meta("wetness_01", snappedf(_environmental_wetness, 0.001))
					mi.set_meta("wetness_01", snappedf(_environmental_wetness, 0.001))
					_tp_synced_skin_mesh_count += 1
			elif _is_3p_skin_mesh(mi):
				if _skin_override_active or _environmental_wetness > 0.001:
					if not _tp_orig_materials.has(iid):
						_tp_orig_materials[iid] = mi.material_override
					if _skin_override_active and not _tp_orig_meshes.has(iid) and mi.mesh != null:
						if _mesh_has_vertex_colors(mi.mesh):
							_tp_orig_meshes[iid] = mi.mesh
							var nm: ArrayMesh = _build_luminance_normalized_mesh(mi.mesh)
							if nm != null:
								_tp_normalized_meshes[iid] = nm
								mi.mesh = nm
					var smat: StandardMaterial3D = _tp_skin_mats.get(iid, null) as StandardMaterial3D
					if smat == null:
						smat = StandardMaterial3D.new()
						smat.resource_name = "Avatar3P_Skin_%s" % mi.name
						smat.vertex_color_use_as_albedo = _mesh_has_vertex_colors(mi.mesh)
						_tp_skin_mats[iid] = smat
					smat.albedo_color = eff_skin_col
					smat.roughness = clampf(eff_skin_rough, 0.04, 1.0)
					smat.metallic = 0.0
					smat.clearcoat_enabled = eff_skin_cc > 0.01
					smat.clearcoat = clampf(eff_skin_cc, 0.0, 1.0)
					smat.clearcoat_roughness = lerpf(0.24, 0.05, clampf(_environmental_wetness, 0.0, 1.0))
					smat.set_meta("appearance_channel", "skin_living")
					smat.set_meta("skin_living_hex", str(skin_st.get("effective_skin_hex", "")))
					smat.set_meta("skin_living_linear", skin_st.get("effective_skin_linear", []))
					smat.set_meta("wetness_01", snappedf(_environmental_wetness, 0.001))
					mi.material_override = smat
					mi.set_meta("wetness_01", snappedf(_environmental_wetness, 0.001))
					_tp_synced_skin_mesh_count += 1
				elif _tp_orig_materials.has(iid):
					mi.material_override = _tp_orig_materials[iid] as Material
					if _tp_orig_meshes.has(iid):
						mi.mesh = _tp_orig_meshes[iid] as Mesh
					mi.set_meta("wetness_01", 0.0)
			else:
				# Non-skin 3P body/garment mesh (e.g. player base body or external mesh): sync wetness cleanly
				if _environmental_wetness > 0.001 and active_mat is StandardMaterial3D:
					if not _tp_orig_materials.has(iid):
						_tp_orig_materials[iid] = mi.material_override
					var orig_std: StandardMaterial3D = active_mat as StandardMaterial3D
					var wmat: StandardMaterial3D = _tp_wet_mats.get(iid, null) as StandardMaterial3D
					if wmat == null:
						wmat = orig_std.duplicate(false) as StandardMaterial3D
						wmat.set_meta("dry_albedo", orig_std.albedo_color)
						wmat.set_meta("dry_roughness", orig_std.roughness)
						wmat.set_meta("dry_metallic", orig_std.metallic)
						_tp_wet_mats[iid] = wmat
					var dry_c: Color = wmat.get_meta("dry_albedo", orig_std.albedo_color) as Color
					var dry_r: float = float(wmat.get_meta("dry_roughness", orig_std.roughness))
					var dry_m: float = float(wmat.get_meta("dry_metallic", orig_std.metallic))
					var wp: Dictionary = _compute_wet_surface_params(dry_c, dry_r, dry_m, 0.0, _environmental_wetness, true)
					wmat.albedo_color = wp["albedo"] as Color
					wmat.roughness = float(wp["roughness"])
					wmat.clearcoat_enabled = float(wp["clearcoat"]) > 0.01
					wmat.clearcoat = float(wp["clearcoat"])
					wmat.clearcoat_roughness = float(wp["clearcoat_roughness"])
					wmat.set_meta("wetness_01", snappedf(_environmental_wetness, 0.001))
					mi.material_override = wmat
					mi.set_meta("wetness_01", snappedf(_environmental_wetness, 0.001))
				elif _environmental_wetness <= 0.001 and _tp_wet_mats.has(iid) and _tp_orig_materials.has(iid):
					mi.material_override = _tp_orig_materials[iid] as Material
					mi.set_meta("wetness_01", 0.0)
		for ch: Node in cur.get_children():
			stack.append(ch)
	var _unused_ovr: Dictionary = overrides


func _restore_3p_avatar_materials() -> void:
	if _avatar_root == null or not is_instance_valid(_avatar_root):
		return
	var stack: Array[Node] = [_avatar_root]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			var iid: int = mi.get_instance_id()
			if _tp_orig_materials.has(iid):
				mi.material_override = _tp_orig_materials[iid] as Material
			if _tp_orig_meshes.has(iid):
				mi.mesh = _tp_orig_meshes[iid] as Mesh
		for ch: Node in cur.get_children():
			stack.append(ch)


static func _is_3p_skin_mesh(mi: MeshInstance3D) -> bool:
	if bool(mi.get_meta("is_skin_mesh", false)):
		return true
	var reg: String = str(mi.get_meta("body_region", "")).strip_edges().to_upper()
	if reg in ["HEAD", "NECK", "HAND_L", "HAND_R"]:
		return true
	var low: String = mi.name.to_lower()
	if low.contains("cloak") or low.contains("garment") or low.contains("weapon") or low.contains("boot") or low.contains("hat") or low.contains("helm") or low.contains("hair"):
		return false
	return (
		low.contains("skin")
		or low.contains("head")
		or low.contains("face")
		or low.contains("hand")
		or low.contains("palm")
		or low.contains("finger")
		or low.contains("thumb")
		or low.contains("neck")
	)


static func _mesh_has_vertex_colors(mesh: Mesh) -> bool:
	if mesh == null or mesh.get_surface_count() <= 0:
		return false
	var arrs: Array = mesh.surface_get_arrays(0)
	return arrs.size() > Mesh.ARRAY_COLOR and arrs[Mesh.ARRAY_COLOR] is PackedColorArray and not (arrs[Mesh.ARRAY_COLOR] as PackedColorArray).is_empty()


# ============================================================================
# Internal 1P Sculpted Hands/Sleeves/Bracers Material Sync
# ============================================================================

func _find_fp_hands_root() -> Node3D:
	if _player_controller == null or not is_instance_valid(_player_controller):
		return null
	var vm_root: Node3D = null
	if _player_controller.has_method("get_viewmodel_root"):
		var raw_vm: Variant = _player_controller.call("get_viewmodel_root")
		if raw_vm is Node3D and is_instance_valid(raw_vm):
			vm_root = raw_vm as Node3D
	if vm_root == null:
		vm_root = _player_controller.find_child("FirstPersonViewmodelRoot", true, false) as Node3D
	if vm_root == null:
		return null
	var rig: Node = vm_root.get_node_or_null("ViewmodelRig")
	if rig != null:
		var hands: Node = rig.get_node_or_null("SculptedHandsRig")
		if hands is Node3D:
			return hands as Node3D
	return vm_root.find_child("SculptedHandsRig", true, false) as Node3D


func _apply_fp_material_overrides(overrides: Dictionary) -> void:
	_fp_synced_mesh_count = 0
	_fp_last_sync_mode = "none"

	# Sync modular 0.004m 1P glove equipment overlay visibility cleanly (0 rebuilds!)
	var next_glove_style: String = str(overrides.get("glove_style", "none"))
	var prev_glove_style: String = _active_glove_style
	_active_glove_style = next_glove_style
	if _player_controller != null and is_instance_valid(_player_controller) and _player_controller.has_method("set_fp_glove_style"):
		_player_controller.call("set_fp_glove_style", _active_glove_style)
	if next_glove_style != prev_glove_style:
		glove_style_changed.emit(_active_glove_style, str(_equipped_slots.get("glove", "glove_none")))

	var hands_root: Node3D = _find_fp_hands_root()
	if hands_root == null or not is_instance_valid(hands_root):
		return

	var sleeve_primary: Color = _arr_to_color(overrides.get("sleeve_primary_tint", null), Color(0.165, 0.263, 0.400, 1.0))
	var sleeve_secondary: Color = _arr_to_color(overrides.get("sleeve_secondary_tint", null), Color(0.894, 0.855, 0.776, 1.0))
	var sleeve_rough: float = float(overrides.get("sleeve_roughness", 0.84))
	var sleeve_metal: float = float(overrides.get("sleeve_metallic", 0.02))
	var trim_tint: Color = _arr_to_color(overrides.get("trim_tint", null), Color(0.898, 0.733, 0.322, 1.0))
	var trim_rough: float = float(overrides.get("trim_roughness", 0.26))
	var trim_metal: float = float(overrides.get("trim_metallic", 0.90))
	var vambrace_tint: Color = _arr_to_color(overrides.get("vambrace_tint", null), Color(0.424, 0.243, 0.137, 1.0))
	var vambrace_rough: float = float(overrides.get("vambrace_roughness", 0.72))
	var vambrace_metal: float = float(overrides.get("vambrace_metallic", 0.04))
	var vambrace_gloss: float = float(overrides.get("vambrace_wetness_gloss", 0.12))

	var saw_shader: bool = false
	var saw_standard: bool = false

	var stack: Array[Node] = [hands_root]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			var side: String = _detect_fp_mesh_side(mi, hands_root)
			var active_mat: Material = mi.material_override
			if active_mat == null and mi.mesh != null and mi.mesh.get_surface_count() > 0:
				active_mat = mi.get_active_material(0)

			if active_mat is ShaderMaterial:
				if _apply_to_fp_atlas_shader_mesh(
					mi,
					side,
					active_mat as ShaderMaterial,
					overrides
				):
					saw_shader = true
					_fp_synced_mesh_count += 1
			else:
				var channel: String = _classify_procedural_fp_mesh_channel(mi.name)
				if channel == "skin_living":
					_apply_to_fp_skin_standard_mesh(mi, overrides)
				elif channel == "glove_cuff" or channel == "glove_body":
					_apply_to_fp_glove_standard_mesh(mi, channel, side, overrides)
				elif not channel.is_empty():
					_apply_to_fp_standard_mesh(
						mi,
						channel,
						side,
						sleeve_primary,
						sleeve_secondary,
						sleeve_rough,
						sleeve_metal,
						trim_tint,
						trim_rough,
						trim_metal,
						vambrace_tint,
						vambrace_rough,
						vambrace_metal,
						vambrace_gloss,
						overrides
					)
					saw_standard = true
					_fp_synced_mesh_count += 1

		for child: Node in cur.get_children():
			stack.append(child)

	if saw_shader and saw_standard:
		_fp_last_sync_mode = "mixed_atlas_and_procedural"
	elif saw_shader:
		_fp_last_sync_mode = "catalog_glb_semantic_shader"
	elif saw_standard:
		_fp_last_sync_mode = "procedural_standard_material"

	hands_root.set_meta("v7_style_id", V7_STYLE_ID)
	hands_root.set_meta("v7_hand_pitch_m", V7_HAND_PITCH_M)
	hands_root.set_meta("v7_cgrip_hands", true)
	hands_root.set_meta("v7_glove_id", str(_equipped_slots.get("glove", "glove_none")))
	hands_root.set_meta("v7_glove_style", _active_glove_style)
	hands_root.set_meta("wardrobe_1p_sync_state", overrides.duplicate(true))
	hands_root.set_meta("wardrobe_1p_sync_mode", _fp_last_sync_mode)
	hands_root.set_meta("wardrobe_1p_synced_mesh_count", _fp_synced_mesh_count)
	hands_root.set_meta("appearance_skin_state", get_skin_tone_state())
	hands_root.set_meta("wardrobe_wetness_01", snappedf(_environmental_wetness, 0.001))


func _detect_fp_mesh_side(mi: MeshInstance3D, stop_node: Node) -> String:
	var cur: Node = mi
	while cur != null and cur != stop_node:
		var nm: String = cur.name
		if nm.ends_with("_L") or nm.ends_with(".L") or nm.contains("_L_") or nm.contains(".L_"):
			return "L"
		if nm.ends_with("_R") or nm.ends_with(".R") or nm.contains("_R_") or nm.contains(".R_"):
			return "R"
		cur = cur.get_parent()
	return "R"


func _classify_procedural_fp_mesh_channel(node_name: String) -> String:
	var low: String = node_name.to_lower()
	# Modular 0.004m glove layers route to dedicated glove_cuff (bracer-aware) & glove_body channels
	if low.begins_with("glovehalffinger") or low.begins_with("glovefullleather"):
		if low.contains("cuff"):
			return "glove_cuff"
		return "glove_body"
	# Living skin meshes NEVER receive wardrobe_channel; they route strictly to skin_living
	if low.begins_with("barehands") or low.contains("palm") or low.contains("thumb") or low.contains("finger") or low.contains("skin"):
		return "skin_living"
	if low.contains("trim") or low.contains("buckle") or low.contains("brass") or low.contains("rivet"):
		return "trim"
	if low.contains("linen"):
		return "sleeve_secondary"
	if low.contains("sleeve") or low.contains("cuff"):
		return "sleeve"
	if low.contains("vambrace") or low.contains("bracer") or low.contains("wriststrap") or low.contains("leather"):
		return "vambrace"
	return ""


func _apply_to_fp_skin_standard_mesh(mi: MeshInstance3D, _overrides: Dictionary) -> void:
	var iid: int = mi.get_instance_id()
	if not _skin_override_active and _environmental_wetness <= 0.001:
		# Strictly preserve original BareHands/SculptedPalm material untouched when no skin/wet override is active!
		if _fp_orig_materials.has(iid):
			mi.material_override = _fp_orig_materials[iid] as Material
		if _fp_orig_meshes.has(iid):
			mi.mesh = _fp_orig_meshes[iid] as Mesh
		mi.set_meta("wetness_01", 0.0)
		return

	if not _fp_orig_materials.has(iid):
		_fp_orig_materials[iid] = mi.material_override
	if _skin_override_active and not _fp_orig_meshes.has(iid) and mi.mesh != null:
		_fp_orig_meshes[iid] = mi.mesh
		var norm_mesh: ArrayMesh = _build_luminance_normalized_mesh(mi.mesh)
		if norm_mesh != null:
			_fp_normalized_meshes[iid] = norm_mesh
			mi.mesh = norm_mesh

	var skin_st: Dictionary = get_skin_tone_state()
	var eff_col: Color = _arr_to_color(skin_st.get("effective_skin_srgb", null), _skin_base_color)
	if not _skin_override_active:
		# Wetness-only darkening multiplier on original peach-tan vertex colors without changing base hue!
		var wet_p: Dictionary = _compute_wet_surface_params(Color.WHITE, 0.60, 0.0, 0.0, _environmental_wetness, false)
		eff_col = wet_p["albedo"] as Color

	if _fp_skin_std_mat == null:
		_fp_skin_std_mat = StandardMaterial3D.new()
		_fp_skin_std_mat.resource_name = "Appearance1P_SkinLiving"
		_fp_skin_std_mat.vertex_color_use_as_albedo = true

	var eff_r: float = float(skin_st.get("effective_skin_roughness", 0.60))
	var eff_cc: float = float(skin_st.get("effective_skin_clearcoat", 0.0))
	_fp_skin_std_mat.albedo_color = eff_col
	_fp_skin_std_mat.roughness = clampf(eff_r, 0.04, 1.0)
	_fp_skin_std_mat.metallic = 0.0
	_fp_skin_std_mat.clearcoat_enabled = eff_cc > 0.01
	_fp_skin_std_mat.clearcoat = clampf(eff_cc, 0.0, 1.0)
	_fp_skin_std_mat.clearcoat_roughness = lerpf(0.24, 0.05, clampf(_environmental_wetness, 0.0, 1.0))
	# Note: intentionally NEVER sets `wardrobe_channel` meta so torso-outfit isolation checks stay 100% clean!
	_fp_skin_std_mat.set_meta("appearance_channel", "skin_living")
	_fp_skin_std_mat.set_meta("skin_living_hex", str(skin_st.get("effective_skin_hex", "")))
	_fp_skin_std_mat.set_meta("skin_living_linear", skin_st.get("effective_skin_linear", []))
	_fp_skin_std_mat.set_meta("wetness_01", snappedf(_environmental_wetness, 0.001))
	mi.material_override = _fp_skin_std_mat
	mi.set_meta("wetness_01", snappedf(_environmental_wetness, 0.001))


func _apply_to_fp_glove_standard_mesh(mi: MeshInstance3D, channel: String, side: String, overrides: Dictionary) -> void:
	var iid: int = mi.get_instance_id()
	var custom_glove: bool = bool(overrides.get("glove_custom_tint", false))
	var asym_bracer: bool = bool(overrides.get("bracer_asymmetric", false))
	var need_override: bool = custom_glove or _environmental_wetness > 0.001 or (channel == "glove_cuff" and asym_bracer)

	if not need_override:
		if _fp_orig_materials.has(iid):
			mi.material_override = _fp_orig_materials[iid] as Material
		if _fp_orig_meshes.has(iid):
			mi.mesh = _fp_orig_meshes[iid] as Mesh
		mi.set_meta("wetness_01", 0.0)
		return

	if not _fp_orig_materials.has(iid):
		_fp_orig_materials[iid] = mi.material_override
	if (custom_glove or (channel == "glove_cuff" and asym_bracer)) and not _fp_orig_meshes.has(iid) and mi.mesh != null:
		_fp_orig_meshes[iid] = mi.mesh
		var norm_mesh: ArrayMesh = _build_luminance_normalized_mesh(mi.mesh)
		if norm_mesh != null:
			_fp_normalized_meshes[iid] = norm_mesh
			mi.mesh = norm_mesh

	var mat_key: String = "%s_%s" % [channel, side]
	var mat: StandardMaterial3D = _fp_std_mats.get(mat_key, null) as StandardMaterial3D
	if mat == null:
		mat = StandardMaterial3D.new()
		mat.resource_name = "Wardrobe1P_%s" % mat_key
		mat.vertex_color_use_as_albedo = true
		_fp_std_mats[mat_key] = mat

	if channel == "glove_cuff" and asym_bracer:
		var bp: Dictionary = (overrides.get("bracer_left", {}) as Dictionary) if side == "L" else (overrides.get("bracer_right", {}) as Dictionary)
		mat.albedo_color = _arr_to_color(bp.get("tint", overrides.get("glove_tint", null)), Color(0.176, 0.157, 0.169, 1.0))
		mat.roughness = clampf(float(bp.get("roughness", 0.66)), 0.04, 1.0)
		mat.metallic = clampf(float(bp.get("metallic", 0.05)), 0.0, 1.0)
		var g_cc: float = clampf(maxf(float(bp.get("wetness_gloss", 0.0)), float(overrides.get("glove_clearcoat", 0.0))), 0.0, 1.0)
		mat.clearcoat_enabled = g_cc > 0.01
		mat.clearcoat = g_cc
		mat.clearcoat_roughness = lerpf(0.28, 0.05, maxf(g_cc, _environmental_wetness))
		mat.set_meta("bracer_role", str(bp.get("role", "")))
	else:
		var g_col: Color = _arr_to_color(overrides.get("glove_tint", null), Color(0.176, 0.157, 0.169, 1.0))
		if not custom_glove:
			var wp: Dictionary = _compute_wet_surface_params(Color.WHITE, float(overrides.get("glove_roughness", 0.66)), float(overrides.get("glove_metallic", 0.05)), 0.10, _environmental_wetness, true)
			g_col = wp["albedo"] as Color
		mat.albedo_color = g_col
		mat.roughness = clampf(float(overrides.get("glove_roughness", 0.66)), 0.04, 1.0)
		mat.metallic = clampf(float(overrides.get("glove_metallic", 0.05)), 0.0, 1.0)
		var cc_g: float = clampf(float(overrides.get("glove_clearcoat", 0.0)), 0.0, 1.0)
		mat.clearcoat_enabled = cc_g > 0.01
		mat.clearcoat = cc_g
		mat.clearcoat_roughness = lerpf(0.26, 0.05, maxf(cc_g, _environmental_wetness))

	mat.set_meta("wardrobe_channel", channel)
	mat.set_meta("bracer_side", side)
	mat.set_meta("wetness_01", snappedf(_environmental_wetness, 0.001))
	mat.set_meta("wardrobe_1p_sync_state", overrides.duplicate(true))
	mi.material_override = mat
	mi.set_meta("wetness_01", snappedf(_environmental_wetness, 0.001))


func _apply_to_fp_atlas_shader_mesh(
	mi: MeshInstance3D,
	side: String,
	base_sm: ShaderMaterial,
	overrides: Dictionary
) -> bool:
	var iid: int = mi.get_instance_id()
	var sm: ShaderMaterial = _fp_shader_mats.get(iid, null) as ShaderMaterial
	if sm == null:
		var w_shader: Shader = _get_or_build_fp_wardrobe_shader(base_sm.shader)
		if w_shader == null:
			return false
		if not _fp_orig_materials.has(iid):
			_fp_orig_materials[iid] = mi.material_override
		sm = base_sm.duplicate(false) as ShaderMaterial
		sm.shader = w_shader
		_fp_shader_mats[iid] = sm
		mi.material_override = sm

	var bp: Dictionary = (overrides.get("bracer_left", {}) as Dictionary) if side == "L" else (overrides.get("bracer_right", {}) as Dictionary)
	var sleeve_primary_dry: Color = _arr_to_color(overrides.get("sleeve_primary_dry_tint", overrides.get("sleeve_primary_tint", null)), Color(0.165, 0.263, 0.400, 1.0))
	var sleeve_secondary_dry: Color = _arr_to_color(overrides.get("sleeve_secondary_dry_tint", overrides.get("sleeve_secondary_tint", null)), Color(0.894, 0.855, 0.776, 1.0))
	var sleeve_rough_dry: float = float(overrides.get("sleeve_dry_roughness", overrides.get("sleeve_roughness", 0.84)))
	var sleeve_metal: float = float(overrides.get("sleeve_metallic", 0.02))
	var trim_tint_dry: Color = _arr_to_color(bp.get("trim_dry_tint", overrides.get("trim_dry_tint", overrides.get("trim_tint", null))), Color(0.898, 0.733, 0.322, 1.0))
	var trim_rough_dry: float = float(overrides.get("trim_dry_roughness", overrides.get("trim_roughness", 0.26)))
	var trim_metal: float = float(bp.get("trim_metallic", overrides.get("trim_metallic", 0.90)))
	var vamb_tint_dry: Color = _arr_to_color(bp.get("dry_tint", overrides.get("vambrace_dry_tint", overrides.get("vambrace_tint", null))), Color(0.424, 0.243, 0.137, 1.0))
	var vamb_rough_dry: float = float(bp.get("dry_roughness", overrides.get("vambrace_dry_roughness", overrides.get("vambrace_roughness", 0.72))))
	var vamb_metal: float = float(bp.get("metallic", overrides.get("vambrace_metallic", 0.04)))
	var vamb_gloss: float = float(bp.get("wetness_gloss", overrides.get("vambrace_wetness_gloss", 0.12)))

	sm.set_shader_parameter("wardrobe_override_enabled", true)
	sm.set_shader_parameter("sleeve_primary_tint", sleeve_primary_dry)
	sm.set_shader_parameter("sleeve_secondary_tint", sleeve_secondary_dry)
	sm.set_shader_parameter("sleeve_roughness", sleeve_rough_dry)
	sm.set_shader_parameter("sleeve_metallic", sleeve_metal)
	sm.set_shader_parameter("trim_tint", trim_tint_dry)
	sm.set_shader_parameter("trim_roughness", trim_rough_dry)
	sm.set_shader_parameter("trim_metallic", trim_metal)
	sm.set_shader_parameter("vambrace_tint", vamb_tint_dry)
	sm.set_shader_parameter("vambrace_roughness", vamb_rough_dry)
	sm.set_shader_parameter("vambrace_metallic", vamb_metal)
	sm.set_shader_parameter("vambrace_wetness_gloss", vamb_gloss)
	sm.set_shader_parameter("skin_override_enabled", _skin_override_active)
	sm.set_shader_parameter("skin_living_tint", _skin_base_color)
	sm.set_shader_parameter("skin_warm_tint", _skin_warm_color)
	sm.set_shader_parameter("skin_shadow_tint", _skin_shadow_color)
	sm.set_shader_parameter("wetness_factor", _environmental_wetness)
	mi.set_instance_shader_parameter("instance_wetness", _environmental_wetness)
	mi.set_meta("wetness_01", snappedf(_environmental_wetness, 0.001))
	sm.set_meta("bracer_side", side)
	sm.set_meta("wetness_01", snappedf(_environmental_wetness, 0.001))
	sm.set_meta("wardrobe_1p_sync_state", overrides.duplicate(true))
	return true


func _apply_to_fp_standard_mesh(
	mi: MeshInstance3D,
	channel: String,
	side: String,
	sleeve_primary: Color,
	sleeve_secondary: Color,
	sleeve_rough: float,
	sleeve_metal: float,
	trim_tint: Color,
	trim_rough: float,
	trim_metal: float,
	vambrace_tint: Color,
	vambrace_rough: float,
	vambrace_metal: float,
	vambrace_gloss: float,
	overrides: Dictionary
) -> void:
	var iid: int = mi.get_instance_id()
	if not _fp_orig_materials.has(iid):
		_fp_orig_materials[iid] = mi.material_override
	if not _fp_orig_meshes.has(iid) and mi.mesh != null:
		_fp_orig_meshes[iid] = mi.mesh
		var norm_mesh: ArrayMesh = _build_luminance_normalized_mesh(mi.mesh)
		if norm_mesh != null:
			_fp_normalized_meshes[iid] = norm_mesh
			mi.mesh = norm_mesh

	var mat_key: String = "%s_%s" % [channel, side] if (channel == "vambrace" or channel == "trim") else channel
	var mat: StandardMaterial3D = _fp_std_mats.get(mat_key, null) as StandardMaterial3D
	if mat == null:
		mat = StandardMaterial3D.new()
		mat.resource_name = "Wardrobe1P_%s" % mat_key
		mat.vertex_color_use_as_albedo = true
		_fp_std_mats[mat_key] = mat

	var bp: Dictionary = (overrides.get("bracer_left", {}) as Dictionary) if side == "L" else (overrides.get("bracer_right", {}) as Dictionary)
	var sleeve_cc: float = clampf(float(overrides.get("sleeve_clearcoat", 0.0)), 0.0, 1.0)
	var trim_cc: float = clampf(float(overrides.get("trim_clearcoat", 0.0)), 0.0, 1.0)

	match channel:
		"sleeve":
			mat.albedo_color = sleeve_primary
			mat.roughness = clampf(sleeve_rough, 0.04, 1.0)
			mat.metallic = clampf(sleeve_metal, 0.0, 1.0)
			mat.clearcoat_enabled = sleeve_cc > 0.01
			mat.clearcoat = sleeve_cc
			mat.clearcoat_roughness = lerpf(0.26, 0.05, maxf(sleeve_cc, _environmental_wetness))
			mat.set_meta("sleeve_secondary_tint", sleeve_secondary)
			mat.set_meta("cuff_style", str(overrides.get("cuff_style", "tailored")))
		"sleeve_secondary":
			mat.albedo_color = sleeve_secondary
			mat.roughness = clampf(lerpf(sleeve_rough, 0.72, 0.35), 0.04, 1.0)
			mat.metallic = clampf(sleeve_metal * 0.25, 0.0, 1.0)
			mat.clearcoat_enabled = sleeve_cc > 0.01
			mat.clearcoat = sleeve_cc
			mat.clearcoat_roughness = lerpf(0.26, 0.05, maxf(sleeve_cc, _environmental_wetness))
		"vambrace":
			var side_v_col: Color = _arr_to_color(bp.get("tint", null), vambrace_tint)
			var side_v_r: float = float(bp.get("roughness", vambrace_rough))
			var side_v_m: float = float(bp.get("metallic", vambrace_metal))
			var side_v_g: float = float(bp.get("wetness_gloss", vambrace_gloss))
			mat.albedo_color = side_v_col
			mat.roughness = clampf(side_v_r, 0.04, 1.0)
			mat.metallic = clampf(side_v_m, 0.0, 1.0)
			mat.clearcoat_enabled = side_v_g > 0.01
			mat.clearcoat = clampf(side_v_g, 0.0, 1.0)
			mat.clearcoat_roughness = lerpf(0.28, 0.06, clampf(side_v_g, 0.0, 1.0))
			mat.set_meta("bracer_side", side)
			mat.set_meta("bracer_role", str(bp.get("role", "standard_bracer")))
		"trim":
			var side_t_col: Color = _arr_to_color(bp.get("trim_tint", null), trim_tint)
			var side_t_r: float = float(bp.get("trim_roughness", trim_rough))
			var side_t_m: float = float(bp.get("trim_metallic", trim_metal))
			mat.albedo_color = side_t_col
			mat.roughness = clampf(side_t_r, 0.04, 1.0)
			mat.metallic = clampf(side_t_m, 0.0, 1.0)
			mat.clearcoat_enabled = trim_cc > 0.01
			mat.clearcoat = trim_cc
			mat.clearcoat_roughness = lerpf(0.22, 0.05, maxf(trim_cc, _environmental_wetness))
			mat.set_meta("bracer_side", side)

	mat.set_meta("wardrobe_channel", channel)
	mat.set_meta("wetness_01", snappedf(_environmental_wetness, 0.001))
	mat.set_meta("wardrobe_1p_sync_state", overrides.duplicate(true))
	mi.material_override = mat
	mi.set_meta("wetness_01", snappedf(_environmental_wetness, 0.001))


## Normalizes baked procedural vertex colors to neutral grayscale luminance [0.80..1.00]
## so StandardMaterial3D.albedo_color drives exact outfit hue without royal-blue tint muddying.
func _build_luminance_normalized_mesh(src_mesh: Mesh) -> ArrayMesh:
	if src_mesh == null or src_mesh.get_surface_count() <= 0:
		return null
	var dst := ArrayMesh.new()
	for s_idx: int in range(src_mesh.get_surface_count()):
		var arrays: Array = src_mesh.surface_get_arrays(s_idx)
		if arrays.size() > Mesh.ARRAY_COLOR and arrays[Mesh.ARRAY_COLOR] is PackedColorArray:
			var orig_cols: PackedColorArray = arrays[Mesh.ARRAY_COLOR] as PackedColorArray
			var min_lum: float = 1.0
			var max_lum: float = 0.0
			for c: Color in orig_cols:
				var lum: float = c.r * 0.299 + c.g * 0.587 + c.b * 0.114
				min_lum = minf(min_lum, lum)
				max_lum = maxf(max_lum, lum)
			var span: float = maxf(0.001, max_lum - min_lum)
			var neutral := PackedColorArray()
			neutral.resize(orig_cols.size())
			for i: int in range(orig_cols.size()):
				var c: Color = orig_cols[i]
				var lum: float = c.r * 0.299 + c.g * 0.587 + c.b * 0.114
				var shade: float = lerpf(0.84, 1.00, clampf((lum - min_lum) / span, 0.0, 1.0))
				neutral[i] = Color(shade, shade, shade, c.a)
			arrays[Mesh.ARRAY_COLOR] = neutral
		dst.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	return dst


func _get_or_build_fp_wardrobe_shader(base_shader: Shader) -> Shader:
	if _fp_wardrobe_shader != null:
		return _fp_wardrobe_shader
	var src: String = ""
	if base_shader != null and not base_shader.code.is_empty():
		src = base_shader.code
	elif ResourceLoader.exists(VOXEL_ATLAS_SHADER_PATH):
		var loaded: Resource = ResourceLoader.load(VOXEL_ATLAS_SHADER_PATH)
		if loaded is Shader:
			src = (loaded as Shader).code
	if src.is_empty():
		return null

	var uniform_block: String = """
// V04-WARDROBE-SYNC + WP-AC24 per-semantic-material 1P/3P sleeve/trim/vambrace & living skin overrides
uniform bool wardrobe_override_enabled = false;
uniform vec4 sleeve_primary_tint : source_color = vec4(0.165, 0.263, 0.400, 1.0);
uniform vec4 sleeve_secondary_tint : source_color = vec4(0.894, 0.855, 0.776, 1.0);
uniform float sleeve_roughness : hint_range(0.04, 1.0) = 0.84;
uniform float sleeve_metallic : hint_range(0.0, 1.0) = 0.02;
uniform vec4 trim_tint : source_color = vec4(0.898, 0.733, 0.322, 1.0);
uniform float trim_roughness : hint_range(0.04, 1.0) = 0.26;
uniform float trim_metallic : hint_range(0.0, 1.0) = 0.90;
uniform vec4 vambrace_tint : source_color = vec4(0.424, 0.243, 0.137, 1.0);
uniform float vambrace_roughness : hint_range(0.04, 1.0) = 0.72;
uniform float vambrace_metallic : hint_range(0.0, 1.0) = 0.04;
uniform float vambrace_wetness_gloss : hint_range(0.0, 1.0) = 0.12;
uniform bool skin_override_enabled = false;
uniform vec4 skin_living_tint : source_color = vec4(0.863, 0.643, 0.490, 1.0);
uniform vec4 skin_warm_tint : source_color = vec4(0.796, 0.561, 0.412, 1.0);
uniform vec4 skin_shadow_tint : source_color = vec4(0.612, 0.384, 0.267, 1.0);

void fragment() {"""

	var override_block: String = """	if (wardrobe_override_enabled && semantic_mat_id != 32 && semantic_mat_id != 31 && semantic_mat_id != 30) {
		float w_lum = clamp(dot(base_albedo, vec3(0.299, 0.587, 0.114)), 0.05, 1.0);
		if (semantic_mat_id == 12) {
			float w_shade = clamp(w_lum / 0.26, 0.52, 1.38);
			base_albedo = clamp(sleeve_primary_tint.rgb * w_shade, vec3(0.0), vec3(1.0));
			roughness_val = clamp(sleeve_roughness, 0.04, 1.0);
			metallic_val = clamp(sleeve_metallic, 0.0, 1.0);
		} else if (semantic_mat_id == 13) {
			float w_shade = clamp(w_lum / 0.84, 0.65, 1.20);
			base_albedo = clamp(sleeve_secondary_tint.rgb * w_shade, vec3(0.0), vec3(1.0));
			roughness_val = clamp(mix(sleeve_roughness, 0.56, 0.35), 0.04, 1.0);
			metallic_val = clamp(sleeve_metallic * 0.5, 0.0, 1.0);
		} else if (semantic_mat_id == 10 || semantic_mat_id == 9 || semantic_mat_id == 8 || semantic_mat_id == 11) {
			float w_shade = clamp(w_lum / 0.72, 0.62, 1.28);
			base_albedo = clamp(trim_tint.rgb * w_shade, vec3(0.0), vec3(1.0));
			roughness_val = clamp(trim_roughness, 0.04, 1.0);
			metallic_val = clamp(trim_metallic, 0.0, 1.0);
			specular_val = mix(0.46, 0.74, metallic_val);
		} else if (semantic_mat_id == 14) {
			float w_shade = clamp(w_lum / 0.28, 0.45, 1.45);
			base_albedo = clamp(vambrace_tint.rgb * w_shade, vec3(0.0), vec3(1.0));
			roughness_val = clamp(vambrace_roughness, 0.04, 1.0);
			metallic_val = clamp(vambrace_metallic, 0.0, 1.0);
			float v_wet = clamp(vambrace_wetness_gloss, 0.0, 1.0);
			if (v_wet > 0.001) {
				base_albedo *= mix(1.0, 0.82, v_wet * (1.0 - metallic_val));
				roughness_val = mix(roughness_val, min(roughness_val, 0.16), v_wet * 0.75);
				specular_val = mix(specular_val, 0.84, v_wet);
				clearcoat_val = max(clearcoat_val, v_wet * 0.85);
				clearcoat_rough = min(clearcoat_rough, mix(0.28, 0.06, v_wet));
			}
		}
	}
	if (skin_override_enabled && (semantic_mat_id == 32 || semantic_mat_id == 31)) {
		float s_lum = clamp(dot(base_albedo, vec3(0.299, 0.587, 0.114)), 0.05, 1.0);
		float s_detail = clamp(s_lum / 0.52, 0.68, 1.24);
		base_albedo = clamp(skin_living_tint.rgb * s_detail, vec3(0.0), vec3(1.0));
		metallic_val = 0.0;
	}

	float wet = clamp(max(wetness_factor, instance_wetness), 0.0, 1.0);"""

	if not src.contains("void fragment() {"):
		return null
	src = src.replace("void fragment() {", uniform_block)
	var wet_anchor: String = "float wet = clamp(max(wetness_factor, instance_wetness), 0.0, 1.0);"
	if src.contains(wet_anchor):
		src = src.replace(wet_anchor, override_block)
	else:
		src = src.replace("ALBEDO = base_albedo;", override_block + "\n\tALBEDO = base_albedo;")

	var compiled := Shader.new()
	compiled.code = src
	_fp_wardrobe_shader = compiled
	return _fp_wardrobe_shader


func _restore_fp_materials() -> void:
	var hands_root: Node3D = _find_fp_hands_root()
	if hands_root == null or not is_instance_valid(hands_root):
		return
	var stack: Array[Node] = [hands_root]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			var iid: int = mi.get_instance_id()
			if _fp_orig_materials.has(iid):
				mi.material_override = _fp_orig_materials[iid] as Material
			if _fp_orig_meshes.has(iid):
				mi.mesh = _fp_orig_meshes[iid] as Mesh
		for child: Node in cur.get_children():
			stack.append(child)


# ============================================================================
# Authoritative RPG & HUD Stat Push
# ============================================================================

func _push_stats_to_rpg() -> void:
	if _rpg_progression == null or not is_instance_valid(_rpg_progression):
		return
	_syncing_rpg = true

	for slot: String in ["torso", "cloak"]:
		var item_id: String = str(_equipped_slots.get(slot, ""))
		var spec: Dictionary = GARMENT_REGISTRY.get(item_id, {}) as Dictionary
		var rpg_item_id: String = str(spec.get("rpg_item_id", "")).strip_edges()
		if not rpg_item_id.is_empty() and _rpg_progression.has_method("equip_item"):
			_rpg_progression.call("equip_item", rpg_item_id)
		else:
			# Unequip slot in SeedRpgProgressionV2 when wearing bare linen / no cloak
			var eq_raw: Variant = _rpg_progression.get("_equipped")
			if eq_raw is Dictionary and (eq_raw as Dictionary).has(slot):
				(eq_raw as Dictionary).erase(slot)

	# Recompute authoritative hero stats after RPG equipment updates
	if _rpg_progression.has_method("compute_hero_stats"):
		var raw_rpg: Variant = _rpg_progression.call("compute_hero_stats")
		if raw_rpg is Dictionary:
			_active_stats["rpg_hero_stats"] = (raw_rpg as Dictionary).duplicate(true)

	_rpg_progression.set_meta("wardrobe_equipment_stats", _active_stats.duplicate(true))
	_rpg_progression.set_meta("wardrobe_equipped_slots", _equipped_slots.duplicate(true))
	_rpg_progression.set_meta("wardrobe_1p_overrides", _active_fp_overrides.duplicate(true))
	_syncing_rpg = false


func _push_stats_to_hud(emit_toast: bool) -> void:
	if _hud == null or not is_instance_valid(_hud):
		return

	var torso_spec: Dictionary = GARMENT_REGISTRY.get(str(_equipped_slots.get("torso", "")), {}) as Dictionary
	var cloak_spec: Dictionary = GARMENT_REGISTRY.get(str(_equipped_slots.get("cloak", "")), {}) as Dictionary
	var bracer_spec: Dictionary = GARMENT_REGISTRY.get(str(_equipped_slots.get("bracer", "")), {}) as Dictionary
	var glove_spec: Dictionary = GARMENT_REGISTRY.get(str(_equipped_slots.get("glove", "glove_none")), {}) as Dictionary

	var torso_zh: String = str(torso_spec.get("name_zh", "旅人装束"))
	var cloak_zh: String = str(cloak_spec.get("name_zh", "无披风"))
	var bracer_zh: String = str(bracer_spec.get("name_zh", "随上装配对"))
	var glove_zh: String = str(glove_spec.get("name_zh", "裸手无套"))

	if _hud.has_method("update_character_identity"):
		_hud.call("update_character_identity", {
			"wardrobe_outfit_zh": torso_zh,
			"wardrobe_cloak_zh": cloak_zh,
			"wardrobe_bracer_zh": bracer_zh,
			"wardrobe_glove_zh": glove_zh,
			"wardrobe_glove_style": _active_glove_style,
			"wardrobe_slots": _equipped_slots.duplicate(true),
			"armor_rating": float(_active_stats.get("armor_rating", 0.0)),
			"stamina_regen_mult": float(_active_stats.get("stamina_regen_mult", 1.0)),
			"cold_resist": float(_active_stats.get("cold_resist", 0.0)),
			"rain_resist": float(_active_stats.get("rain_resist", 0.0)),
			"encumbrance_kg": float(_active_stats.get("encumbrance_kg", 0.0)),
			"encumbrance_tier": str(_active_stats.get("encumbrance_tier", "light")),
		})

	_hud.set_meta("wardrobe_equipment_stats", _active_stats.duplicate(true))
	_hud.set_meta("wardrobe_1p_overrides", _active_fp_overrides.duplicate(true))
	_hud.set_meta("wardrobe_equipped_slots", _equipped_slots.duplicate(true))

	if emit_toast:
		var msg: String = "换装同步: %s (护甲 %.0f | 耐寒 %.0f%% | 防雨 %.0f%% | 负重 %.1fkg)" % [
			torso_zh,
			float(_active_stats.get("armor_rating", 0.0)),
			float(_active_stats.get("cold_resist", 0.0)),
			float(_active_stats.get("rain_resist", 0.0)),
			float(_active_stats.get("encumbrance_kg", 0.0)),
		]
		if _hud.has_method("show_toast"):
			_hud.call("show_toast", msg, 2.2)
		if _hud.has_method("push_log"):
			_hud.call("push_log", msg)


# ============================================================================
# World Discovery & Signal Wiring
# ============================================================================

func _connect_world_signals() -> void:
	if _wearable_fitter != null and is_instance_valid(_wearable_fitter) and _wearable_fitter.has_signal("on_outfit_changed"):
		if not _wearable_fitter.is_connected("on_outfit_changed", _on_fitter_outfit_changed):
			_wearable_fitter.connect("on_outfit_changed", _on_fitter_outfit_changed)
	if _hud != null and is_instance_valid(_hud) and _hud.has_signal("equipment_changed"):
		if not _hud.is_connected("equipment_changed", _on_hud_equipment_changed):
			_hud.connect("equipment_changed", _on_hud_equipment_changed)
	if _rpg_progression != null and is_instance_valid(_rpg_progression) and _rpg_progression.has_signal("equipment_changed"):
		if not _rpg_progression.is_connected("equipment_changed", _on_rpg_equipment_changed):
			_rpg_progression.connect("equipment_changed", _on_rpg_equipment_changed)
	if _player_controller != null and is_instance_valid(_player_controller):
		if _player_controller.has_signal("viewmodel_changed"):
			if not _player_controller.is_connected("viewmodel_changed", _on_player_viewmodel_changed):
				_player_controller.connect("viewmodel_changed", _on_player_viewmodel_changed)
		if _player_controller.has_signal("equipment_instance_changed"):
			if not _player_controller.is_connected("equipment_instance_changed", _on_player_equipment_instance_changed):
				_player_controller.connect("equipment_instance_changed", _on_player_equipment_instance_changed)
		if _player_controller.has_signal("catalog_weapon_changed"):
			_player_controller.connect("catalog_weapon_changed", _on_catalog_weapon_changed)
		if _player_controller.has_signal("catalog_action_played"):
			_player_controller.connect("catalog_action_played", play_catalog_action)


func _disconnect_world_signals() -> void:
	if _wearable_fitter != null and is_instance_valid(_wearable_fitter) and _wearable_fitter.has_signal("on_outfit_changed"):
		if _wearable_fitter.is_connected("on_outfit_changed", _on_fitter_outfit_changed):
			_wearable_fitter.disconnect("on_outfit_changed", _on_fitter_outfit_changed)
	if _hud != null and is_instance_valid(_hud) and _hud.has_signal("equipment_changed"):
		if _hud.is_connected("equipment_changed", _on_hud_equipment_changed):
			_hud.disconnect("equipment_changed", _on_hud_equipment_changed)
	if _rpg_progression != null and is_instance_valid(_rpg_progression) and _rpg_progression.has_signal("equipment_changed"):
		if _rpg_progression.is_connected("equipment_changed", _on_rpg_equipment_changed):
			_rpg_progression.disconnect("equipment_changed", _on_rpg_equipment_changed)
	if _player_controller != null and is_instance_valid(_player_controller):
		if _player_controller.has_signal("viewmodel_changed"):
			if _player_controller.is_connected("viewmodel_changed", _on_player_viewmodel_changed):
				_player_controller.disconnect("viewmodel_changed", _on_player_viewmodel_changed)
		if _player_controller.has_signal("equipment_instance_changed"):
			if _player_controller.is_connected("equipment_instance_changed", _on_player_equipment_instance_changed):
				_player_controller.disconnect("equipment_instance_changed", _on_player_equipment_instance_changed)
		if _player_controller.has_signal("catalog_weapon_changed") and _player_controller.is_connected("catalog_weapon_changed", _on_catalog_weapon_changed):
			_player_controller.disconnect("catalog_weapon_changed", _on_catalog_weapon_changed)
		if _player_controller.has_signal("catalog_action_played") and _player_controller.is_connected("catalog_action_played", play_catalog_action):
			_player_controller.disconnect("catalog_action_played", play_catalog_action)


func _seed_initial_weapon_from_player() -> void:
	if _player_controller != null and is_instance_valid(_player_controller) and _player_controller.has_method("get_held_equipment_state"):
		var hst: Dictionary = _player_controller.call("get_held_equipment_state") as Dictionary
		_weapon_state = {
			"mainhand_item_id": str(hst.get("item_id", "sword")),
			"mainhand_instance_id": str(hst.get("mainhand_instance_id", "")),
			"mainhand_weapon_class": str(hst.get("mainhand_weapon_class", "sword")),
			"offhand_item_id": str(hst.get("offhand_item_id", "")),
			"offhand_instance_id": str(hst.get("offhand_instance_id", "")),
			"offhand_weapon_class": str(hst.get("offhand_weapon_class", "")),
			"hand_pose": str(hst.get("hand_pose", "weapon_grip")),
			"grip_socket": str(hst.get("grip_socket", "weapon_grip_R")),
			"grip_side": str(hst.get("grip_side", "R")),
		}
		if _player_controller.has_method("catalog_weapon_id"):
			var real_id := str(_player_controller.call("catalog_weapon_id"))
			var profile := Armory.profile(real_id)
			if not profile.is_empty():
				_weapon_state = _third_armory.catalog_state(_weapon_state, profile)


func _on_catalog_weapon_changed(asset_id: String) -> void:
	if _syncing_weapon:
		return
	_seed_initial_weapon_from_player()
	if asset_id.is_empty():
		_sync_3p_weapon_sockets()
	else:
		equip_catalog_weapon(asset_id)


func _on_player_viewmodel_changed(_slot_index: int, _item_id: String, _item_name_zh: String) -> void:
	if _syncing_weapon:
		return
	_seed_initial_weapon_from_player()
	_sync_3p_weapon_sockets()
	equipment_instance_synced.emit(get_weapon_sync_state())


func _on_player_equipment_instance_changed(_hand_slot: String, _instance_id: String, _item_id: String, _hand_pose: String) -> void:
	if _syncing_weapon:
		return
	_seed_initial_weapon_from_player()
	_sync_3p_weapon_sockets()
	equipment_instance_synced.emit(get_weapon_sync_state())


func _seed_initial_slots_from_rpg() -> void:
	_equipped_slots = DEFAULT_EQUIPPED_SLOTS.duplicate(true)
	if _rpg_progression == null or not is_instance_valid(_rpg_progression):
		return
	if not _rpg_progression.has_method("compute_hero_stats"):
		return
	var raw_stats: Variant = _rpg_progression.call("compute_hero_stats")
	if not (raw_stats is Dictionary):
		return
	var eq_map: Variant = (raw_stats as Dictionary).get("equipped", null)
	if not (eq_map is Dictionary):
		return
	var eq: Dictionary = eq_map as Dictionary
	for slot: String in ["torso", "cloak", "bracer", "glove"]:
		if eq.has(slot):
			var resolved: String = resolve_garment_id(str(eq[slot]), slot)
			if not resolved.is_empty():
				_equipped_slots[slot] = resolved


func _on_hud_equipment_changed(slot_name: String, item_id: String) -> void:
	if Wardrobe.has_item(item_id):
		equip_garment(item_id, slot_name, false)
		return
	var norm_slot: String = _normalize_wardrobe_slot(slot_name)
	if norm_slot.is_empty():
		return
	var resolved: String = resolve_garment_id(item_id, norm_slot)
	if resolved.is_empty():
		return
	equip_garment(resolved, norm_slot, true)


func _on_rpg_equipment_changed(slot: String, item_id: String, _stats: Dictionary) -> void:
	if _syncing_rpg:
		return
	var norm_slot: String = _normalize_wardrobe_slot(slot)
	if norm_slot.is_empty():
		return
	var resolved: String = resolve_garment_id(item_id, norm_slot)
	if resolved.is_empty():
		return
	if str(_equipped_slots.get(norm_slot, "")) == resolved:
		return
	equip_garment(resolved, norm_slot, false)


func _on_fitter_outfit_changed(summary: Dictionary) -> void:
	if _syncing_3p:
		return
	var slots_raw: Variant = summary.get("slots", null)
	if not (slots_raw is Dictionary):
		return
	var slots_map: Dictionary = slots_raw as Dictionary
	var changed: bool = false
	for slot_key_raw: Variant in slots_map.keys():
		var slot_key: String = str(slot_key_raw)
		var norm_slot: String = _normalize_wardrobe_slot(slot_key)
		if norm_slot.is_empty():
			continue
		var entry: Dictionary = slots_map[slot_key_raw] as Dictionary
		var gid: String = str(entry.get("garment_id", ""))
		var resolved: String = resolve_garment_id(gid, norm_slot)
		if not resolved.is_empty() and str(_equipped_slots.get(norm_slot, "")) != resolved:
			_equipped_slots[norm_slot] = resolved
			changed = true
	if changed:
		_active_fp_overrides = compute_effective_fp_overrides()
		_apply_fp_material_overrides(_active_fp_overrides)
		_active_stats = compute_equipment_stats()
		_push_stats_to_rpg()
		_push_stats_to_hud(false)
		fp_material_overrides_applied.emit(_active_fp_overrides.duplicate(true))
		equipment_stats_recalculated.emit(_active_stats.duplicate(true))
		wardrobe_synced.emit(get_wardrobe_snapshot())


func _discover_avatar_root(player_ctrl: Node, fitter: WearableFitter) -> Node3D:
	if fitter != null and is_instance_valid(fitter):
		var fp: Node = fitter.get_parent()
		if fp is Node3D:
			return fp as Node3D
	if player_ctrl != null and is_instance_valid(player_ctrl):
		var av: Node = player_ctrl.get_node_or_null("AvatarVisual")
		if av is Node3D:
			var hero: Node = av.get_node_or_null("HeroVoxelAvatar")
			if hero is Node3D:
				return hero as Node3D
			var rig: Node = av.get_node_or_null("AvatarRig")
			if rig is Node3D:
				return rig as Node3D
			return av as Node3D
		var rig2: Node = player_ctrl.find_child("AvatarRig", true, false)
		if rig2 is Node3D:
			return rig2 as Node3D
	return null


func _discover_wearable_fitter(avatar_node: Node3D, player_ctrl: Node) -> WearableFitter:
	if avatar_node != null and is_instance_valid(avatar_node):
		for child: Node in avatar_node.get_children():
			if child is WearableFitter:
				return child as WearableFitter
	if player_ctrl != null and is_instance_valid(player_ctrl):
		var found: Node = player_ctrl.find_child("HeroWearableFitter", true, false)
		if found is WearableFitter:
			return found as WearableFitter
		found = player_ctrl.find_child("WearableFitter", true, false)
		if found is WearableFitter:
			return found as WearableFitter
	return null


func _discover_hud(player_ctrl: Node) -> Node:
	if player_ctrl != null and is_instance_valid(player_ctrl):
		var parent_node: Node = player_ctrl.get_parent()
		if parent_node != null:
			var sibling_hud: Node = parent_node.get_node_or_null("SeedHud")
			if sibling_hud != null:
				return sibling_hud
	var my_parent: Node = get_parent()
	if my_parent != null:
		var h: Node = my_parent.get_node_or_null("SeedHud")
		if h != null:
			return h
	return null


static func _normalize_wardrobe_slot(raw_slot: String) -> String:
	var k: String = raw_slot.strip_edges().to_lower()
	match k:
		"torso", "chest", "coat", "surcoat", "tunic", "vest", "armor", "chestplate":
			return "torso"
		"cloak", "cape", "mantle", "back":
			return "cloak"
		"bracer", "bracers", "vambrace", "vambraces", "forearm_l", "forearm_r", "forearm.l", "forearm.r", "wrist_l", "wrist_r":
			return "bracer"
		"glove", "gloves", "hand", "hands", "gauntlet", "gauntlets", "glove_l", "glove_r", "hand_l", "hand_r", "hand.l", "hand.r", "手套", "护手":
			return "glove"
		_:
			return ""


static func _arr_to_color(raw: Variant, fallback: Color) -> Color:
	if raw is Color:
		return raw as Color
	if raw is Array and (raw as Array).size() >= 3:
		var a: Array = raw as Array
		var alpha: float = float(a[3]) if a.size() >= 4 else 1.0
		return Color(float(a[0]), float(a[1]), float(a[2]), alpha)
	return fallback


static func _color_to_arr(col: Color) -> Array[float]:
	return [
		snappedf(col.r, 0.001),
		snappedf(col.g, 0.001),
		snappedf(col.b, 0.001),
		snappedf(col.a, 0.001),
	]


static func _arr_to_vec3(raw: Variant, fallback: Vector3) -> Vector3:
	if raw is Vector3:
		return raw as Vector3
	if raw is Array and (raw as Array).size() >= 3:
		var a: Array = raw as Array
		return Vector3(float(a[0]), float(a[1]), float(a[2]))
	return fallback


# ============================================================================
# WP-AC24 Dynamic Catalog Garment Resolution & Dye Helpers
# ============================================================================

func _lookup_garment_spec(item_id: String) -> Dictionary:
	if GARMENT_REGISTRY.has(item_id):
		return GARMENT_REGISTRY[item_id] as Dictionary
	if _dynamic_garment_specs.has(item_id):
		return _dynamic_garment_specs[item_id] as Dictionary
	return {}


func _resolve_garment_id_instance(raw_id: String, slot_hint: String = "") -> String:
	var clean: String = raw_id.strip_edges()
	if _dynamic_garment_specs.has(clean):
		return clean
	return resolve_garment_id(clean, slot_hint)


func _ensure_garment_registered_for_slot(
	garment_id: String,
	slot: String,
	item_ref: Dictionary,
	catalog_descriptors: Dictionary
) -> String:
	var resolved: String = _resolve_garment_id_instance(garment_id, slot)
	if not resolved.is_empty():
		return resolved
	var clean: String = garment_id.strip_edges()
	if clean.is_empty():
		return ""
	var desc: Dictionary = catalog_descriptors.get(clean, {}) as Dictionary if catalog_descriptors.has(clean) else {}
	if desc.is_empty():
		desc = {"id": clean, "slot": slot}
	if item_ref.has("dyeChannels") and item_ref["dyeChannels"] is Dictionary:
		desc["dyeChannels"] = (item_ref["dyeChannels"] as Dictionary).duplicate(true)
	if item_ref.has("mountSlots") and item_ref["mountSlots"] is Array:
		desc["mountSlots"] = (item_ref["mountSlots"] as Array).duplicate(true)
	return _register_dynamic_garment_descriptor(clean, desc, slot)


func _register_dynamic_garment_descriptor(garment_id: String, desc: Dictionary, forced_slot: String = "") -> String:
	var clean: String = garment_id.strip_edges()
	if clean.is_empty() or Wardrobe.has_item(clean):
		return ""
	var slot: String = forced_slot
	if slot.is_empty():
		var hs: String = str(desc.get("hostSlot", desc.get("slot", ""))).strip_edges().to_lower()
		if hs == "upper_outfit" or hs == "torso":
			slot = "torso"
		elif hs == "cloak_backpiece" or hs == "cloak":
			slot = "cloak"
		elif hs == "bracer" or hs == "bracers":
			slot = "bracer"
		elif hs == "gloves" or hs == "glove":
			slot = "glove"
		else:
			var mslots: Array = desc.get("mountSlots", []) as Array
			if mslots.has("bracer.L") or mslots.has("bracer.R"):
				slot = "bracer"
			elif mslots.has("glove.L") or mslots.has("glove.R"):
				slot = "glove"
			elif mslots.has("cape") or mslots.has("shawl"):
				slot = "cloak"
			else:
				slot = "torso"

	var dye_raw: Variant = desc.get("dyeChannels", desc.get("dyePalette", desc.get("defaultDyePalette", {})))
	var dye: Dictionary = _resolve_dye_dictionary(dye_raw as Dictionary) if dye_raw is Dictionary else {}
	var p_col: Color = _parse_hex_or_color(dye.get("primary", desc.get("primaryColor", null)), Color(0.26, 0.34, 0.44, 1.0))
	var s_col: Color = _parse_hex_or_color(dye.get("secondary", desc.get("secondaryColor", null)), p_col.lightened(0.24))
	var a_col: Color = _parse_hex_or_color(dye.get("accent", dye.get("metal", desc.get("accentColor", null))), Color(0.84, 0.68, 0.30, 1.0))
	var l_col: Color = _parse_hex_or_color(dye.get("leather", null), p_col.darkened(0.20))

	var mount_slots: Array = []
	var dims: Array = [0.48, 0.56, 0.28]
	var radius: float = 0.28
	var glove_tier: String = "none"
	var fp_ovr: Dictionary = {}
	match slot:
		"torso":
			mount_slots = ["torso"]
			fp_ovr = {
				"cuff_style": str(desc.get("cuffStyle", "catalog_tailored")),
				"sleeve_primary_tint": _color_to_arr(p_col),
				"sleeve_secondary_tint": _color_to_arr(s_col),
				"sleeve_roughness": 0.80,
				"sleeve_metallic": 0.04,
				"trim_material": "brass",
				"trim_tint": _color_to_arr(a_col),
				"trim_roughness": 0.30,
				"trim_metallic": 0.84,
				"vambrace_tint": _color_to_arr(l_col),
				"vambrace_roughness": 0.70,
				"vambrace_metallic": 0.05,
				"vambrace_wetness_gloss": 0.14,
			}
		"cloak":
			mount_slots = ["cloak"]
			dims = [0.48, 0.80, 0.10]
			fp_ovr = {
				"cuff_secondary_tint": _color_to_arr(a_col),
				"cuff_accent_blend": 0.25,
				"sleeve_roughness_delta": 0.02,
				"wetness_gloss_bonus": 0.0,
			}
		"bracer":
			mount_slots = ["forearm_l", "forearm_r"]
			dims = [0.105, 0.22, 0.105]
			radius = 0.10
			fp_ovr = {
				"override_vambrace": true,
				"override_trim": true,
				"vambrace_tint": _color_to_arr(l_col if dye.has("leather") else p_col),
				"vambrace_roughness": 0.68,
				"vambrace_metallic": 0.08,
				"vambrace_wetness_gloss": 0.16,
				"trim_material": "brass",
				"trim_tint": _color_to_arr(a_col),
				"trim_roughness": 0.30,
				"trim_metallic": 0.86,
			}
		"glove":
			glove_tier = infer_glove_tier_for_garment(clean, desc)
			mount_slots = [] if glove_tier == "none" else ["glove_l", "glove_r"]
			dims = [0.090, 0.13, 0.060]
			radius = 0.068
			fp_ovr = {
				"glove_style": glove_tier,
				"glove_tint": _color_to_arr(p_col),
				"glove_roughness": 0.64,
				"glove_metallic": 0.06,
			}

	var spec: Dictionary = {
		"item_id": clean,
		"slot": slot,
		"glove_style": glove_tier,
		"custom_glove_tint": (slot == "glove" and glove_tier != "none" and not dye.is_empty()),
		"name_en": str(desc.get("label", desc.get("name_en", clean))),
		"name_zh": str(desc.get("labelZh", desc.get("name_zh", clean))),
		"ui_label_zh": str(desc.get("labelZh", clean)),
		"catalog_entry_id": clean,
		"rpg_item_id": "",
		"mount_slots": mount_slots,
		"body_radius": radius,
		"fallback_dims": dims,
		"primary_color": _color_to_arr(p_col),
		"accent_color": _color_to_arr(a_col),
		"fp_override": fp_ovr,
		"stats": {
			"armor_rating": 6.0 if slot == "torso" else 2.0,
			"stamina_regen_mult": 1.00,
			"cold_resist": 8.0,
			"rain_resist": 8.0,
			"encumbrance_kg": 1.5,
			"atk": 0, "def": 3, "mag": 0, "hp": 4, "mana": 0, "stamina": 2,
		},
	}
	if desc.has("sideOverrides") and desc["sideOverrides"] is Dictionary:
		spec["asymmetric_sides"] = true
		spec["side_overrides"] = (desc["sideOverrides"] as Dictionary).duplicate(true)
	if desc.has("clothParts") and desc["clothParts"] is Array and not (desc["clothParts"] as Array).is_empty():
		spec["xpbd_cape_config"] = {
			"enabled": true,
			"kind": "cape",
			"cols": 7,
			"rows": 9,
			"width_m": 0.46,
			"length_m": 0.80,
			"safety_margin_m": 0.030,
			"weapon_scabbard_enabled": true,
			"substeps": 2,
			"solver_iters": 2,
		}
	_dynamic_garment_specs[clean] = spec
	return clean


static func _pick_first_mount_ref(mount_refs: Dictionary, keys: Array[String]) -> Dictionary:
	for k: String in keys:
		if mount_refs.has(k) and mount_refs[k] is Dictionary:
			return mount_refs[k] as Dictionary
	return {}


static func _normalize_dye_slot(raw_slot: String) -> String:
	var k: String = raw_slot.strip_edges().to_lower()
	match k:
		"torso", "chest", "upper_outfit", "outer_top", "armor_chest", "under_top":
			return "torso"
		"cloak", "cape", "shawl", "cloak_backpiece":
			return "cloak"
		"bracer", "bracers", "vambrace", "vambraces":
			return "bracer"
		"bracer_l", "bracer.l", "forearm_l", "forearm.l":
			return "bracer_l"
		"bracer_r", "bracer.r", "forearm_r", "forearm.r":
			return "bracer_r"
		"glove", "gloves", "glove_l", "glove_r", "glove.l", "glove.r":
			return "glove"
		_:
			return ""


static func _resolve_dye_dictionary(raw_dye: Dictionary) -> Dictionary:
	var out: Dictionary = {}
	var pal_set_id: String = str(raw_dye.get("paletteSetId", raw_dye.get("palette_set_id", ""))).strip_edges().to_lower()
	if not pal_set_id.is_empty() and REGIONAL_DYE_PALETTES.has(pal_set_id):
		var preset: Dictionary = REGIONAL_DYE_PALETTES[pal_set_id] as Dictionary
		for pk_raw: Variant in preset.keys():
			out[str(pk_raw)] = str(preset[pk_raw])

	var key_aliases: Dictionary = {
		"primary": "primary", "fabric_primary": "primary", "fabricPrimary": "primary",
		"secondary": "secondary", "cuff": "secondary", "fabric_secondary": "secondary",
		"accent": "accent", "trim": "accent", "fabric_trim": "accent", "fabricTrim": "accent",
		"metal": "metal",
		"leather": "leather",
		"fur": "fur",
	}
	for k_raw: Variant in raw_dye.keys():
		var k_str: String = str(k_raw)
		if key_aliases.has(k_str):
			var canonical: String = str(key_aliases[k_str])
			var v: Variant = raw_dye[k_raw]
			if v is Color:
				out[canonical] = "#" + (v as Color).to_html(false)
			elif v is Array:
				out[canonical] = "#" + _arr_to_color(v, Color.WHITE).to_html(false)
			elif v is String and not (v as String).strip_edges().is_empty():
				out[canonical] = (v as String).strip_edges()
	return out


static func _parse_hex_or_color(raw: Variant, fallback: Color) -> Color:
	if raw is Color:
		return raw as Color
	if raw is Array:
		return _arr_to_color(raw, fallback)
	if raw is String:
		var s: String = (raw as String).strip_edges()
		if s.is_empty():
			return fallback
		if Color.html_is_valid(s):
			return Color.html(s)
	return fallback


static func _fallback_pose_for_item(item_id: String) -> String:
	var k: String = item_id.strip_edges().to_lower()
	if k.is_empty() or k == "empty" or k == "unarmed":
		return "open_idle"
	if k.contains("bucket"):
		return "bucket_carry"
	if k.contains("staff") or k.contains("wand"):
		return "staff_channel"
	if k.contains("pick") or k.contains("hammer"):
		return "pickaxe_grip"
	if k.contains("lantern") or k.contains("lamp"):
		return "lantern_hold"
	if k.contains("bow"):
		return "bow_draw"
	if k.contains("ration") or k.contains("map") or k.contains("scroll") or k.contains("bread"):
		return "item_hold"
	return "weapon_grip"

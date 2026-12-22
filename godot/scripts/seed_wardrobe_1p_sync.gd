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

const SCHEMA_VERSION: int = 1
const VOXEL_ATLAS_SHADER_PATH: String = "res://shaders/voxel_atlas.gdshader"
const VALID_SLOTS: Array[String] = ["torso", "cloak", "bracer", "glove"]
const VALID_GLOVE_STYLES: Array[String] = ["none", "half_finger", "full_leather"]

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
			"substeps": 6,
			"solver_iters": 5,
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
			"substeps": 6,
			"solver_iters": 5,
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
}

var _player_controller: Node = null
var _wearable_fitter: WearableFitter = null
var _rpg_progression: Node = null
var _hud: Node = null
var _avatar_root: Node3D = null
var _hydrator: SeedAssetHydrator = null

var _attached: bool = false
var _syncing_3p: bool = false
var _syncing_rpg: bool = false
var _environmental_wetness: float = 0.0

var _equipped_slots: Dictionary = DEFAULT_EQUIPPED_SLOTS.duplicate(true)
var _managed_3p_nodes: Dictionary = {} # slot -> Array[Node3D]
var _active_cape_sheet: Dictionary = {}
var _active_cape_config: Dictionary = {"enabled": false}
var _last_cape_audit: Dictionary = {}
var _active_fp_overrides: Dictionary = {}
var _active_stats: Dictionary = {}
var _active_glove_style: String = "none"

# Cached per-instance 1P materials & normalized meshes (reused in-place -> 0 leaks!)
var _fp_wardrobe_shader: Shader = null
var _fp_shader_mats: Dictionary = {} # instance_id(MeshInstance3D) -> ShaderMaterial
var _fp_std_mats: Dictionary = {} # channel ("sleeve" | "vambrace" | "trim") -> StandardMaterial3D
var _fp_orig_materials: Dictionary = {} # instance_id(MeshInstance3D) -> Material
var _fp_orig_meshes: Dictionary = {} # instance_id(MeshInstance3D) -> Mesh
var _fp_normalized_meshes: Dictionary = {} # instance_id(MeshInstance3D) -> ArrayMesh
var _fp_synced_mesh_count: int = 0
var _fp_last_sync_mode: String = "none"
var _sync_revision: int = 0


func _exit_tree() -> void:
	detach_from_world()


## Clean attachment API: binds player_controller, wearable_fitter, and rpg_progression
## (with optional explicit hud and 3P avatar_root overrides; auto-discovers if omitted).
func attach_to_world(
	player_controller: Node,
	wearable_fitter: WearableFitter = null,
	rpg_progression: Node = null,
	hud: Node = null,
	avatar_root: Node3D = null
) -> Dictionary:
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

	if _hydrator == null:
		_hydrator = SeedAssetHydrator.new()

	_connect_world_signals()
	_attached = true

	# Seed initial slots from rpg_progression if it already has canonical garments equipped
	_seed_initial_slots_from_rpg()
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
	_clear_all_managed_3p_nodes()
	_avatar_root = avatar_node
	if _attached:
		_sync_all_3p_mounts()


func detach_from_world() -> void:
	_disconnect_world_signals()
	_clear_all_managed_3p_nodes()
	_restore_fp_materials()
	if _player_controller != null and is_instance_valid(_player_controller) and _player_controller.has_method("set_fp_glove_style"):
		_player_controller.call("set_fp_glove_style", "none")
	_active_glove_style = "none"
	_active_cape_sheet.clear()
	_active_cape_config = {"enabled": false}
	_last_cape_audit.clear()
	_fp_shader_mats.clear()
	_fp_std_mats.clear()
	_fp_orig_materials.clear()
	_fp_orig_meshes.clear()
	_fp_normalized_meshes.clear()
	_fp_wardrobe_shader = null
	if _hydrator != null:
		_hydrator.clear_cache()
		_hydrator = null
	_player_controller = null
	_wearable_fitter = null
	_rpg_progression = null
	_hud = null
	_avatar_root = null
	_attached = false
	_fp_synced_mesh_count = 0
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


## Equips a garment by canonical ID, catalog ID, English name, or [I] Inventory Chinese label.
func equip_garment(item_id: String, slot_override: String = "", emit_toast: bool = true) -> Dictionary:
	var resolved_id: String = resolve_garment_id(item_id, slot_override)
	if resolved_id.is_empty() or not GARMENT_REGISTRY.has(resolved_id):
		return {"ok": false, "reason": "unknown_garment", "requested": item_id}

	var spec: Dictionary = GARMENT_REGISTRY[resolved_id] as Dictionary
	var slot: String = str(spec.get("slot", "torso"))
	_equipped_slots[slot] = resolved_id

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
	var current_spec: Dictionary = GARMENT_REGISTRY.get(current_id, {}) as Dictionary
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
	for slot: String in VALID_SLOTS:
		if preset.has(slot):
			var resolved: String = resolve_garment_id(str(preset[slot]), slot)
			if not resolved.is_empty():
				_equipped_slots[slot] = resolved
	var snap: Dictionary = sync_all(emit_toast)
	return {"ok": true, "preset_id": key, "snapshot": snap}


func set_environmental_wetness(wetness: float) -> Dictionary:
	_environmental_wetness = clampf(wetness, 0.0, 1.0)
	_active_fp_overrides = compute_effective_fp_overrides()
	_apply_fp_material_overrides(_active_fp_overrides)
	fp_material_overrides_applied.emit(_active_fp_overrides.duplicate(true))
	return _active_fp_overrides.duplicate(true)


## Runs a full deterministic synchronization pass:
##   1. 3P WearableFitter mounts + XpbdClothCollider cape sheet
##   2. 1P Sculpted sleeve/trim/vambrace material overrides
##   3. Authoritative RPG equipment stat recalculation + push to SeedRpgProgressionV2 & SeedHud
func sync_all(emit_hud_toast: bool = false) -> Dictionary:
	_sync_revision += 1
	_sync_all_3p_mounts()
	_rebuild_xpbd_cape_sheet()
	_active_fp_overrides = compute_effective_fp_overrides()
	_apply_fp_material_overrides(_active_fp_overrides)
	_active_stats = compute_equipment_stats()
	_push_stats_to_rpg()
	_push_stats_to_hud(emit_hud_toast)

	fp_material_overrides_applied.emit(_active_fp_overrides.duplicate(true))
	equipment_stats_recalculated.emit(_active_stats.duplicate(true))
	var snap: Dictionary = get_wardrobe_snapshot()
	wardrobe_synced.emit(snap)
	return snap


## Steps the active 3P XPBD cape cloth against live AvatarRig / Skeleton3D body capsules
## with mandatory >= 0.025m safety margin and zero body penetration.
func step_cape_cloth(dt: float, wind: Vector3 = Vector3(0.4, 0.0, -1.6)) -> Dictionary:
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

	var substeps: int = int(_active_cape_config.get("substeps", 6))
	var solver_iters: int = int(_active_cape_config.get("solver_iters", 5))
	var safety_margin_m: float = float(_active_cape_config.get("safety_margin_m", XpbdClothCollider.DEFAULT_SAFETY_MARGIN_M))
	var scabbard_on: bool = bool(_active_cape_config.get("weapon_scabbard_enabled", true))

	var audit: Dictionary = XpbdClothCollider.step_xpbd_sheet(
		_active_cape_sheet,
		_avatar_root,
		dt,
		wind,
		substeps,
		solver_iters,
		safety_margin_m,
		scabbard_on
	)
	_last_cape_audit = {
		"active": true,
		"penetrating_count": int(audit.get("penetrating_count", 0)),
		"margin_violation_count": int(audit.get("margin_violation_count", 0)),
		"max_penetration_m": float(audit.get("max_penetration_m", 0.0)),
		"min_clearance_m": float(audit.get("min_clearance_m", 0.0)),
		"collider_count": int(audit.get("collider_count", 0)),
		"projections": int(audit.get("projections", 0)),
	}
	return _last_cape_audit.duplicate(true)


func compute_effective_fp_overrides() -> Dictionary:
	var torso_id: String = str(_equipped_slots.get("torso", "royal_morningstar_surcoat"))
	var cloak_id: String = str(_equipped_slots.get("cloak", "cloak_none"))
	var bracer_id: String = str(_equipped_slots.get("bracer", "bracer_auto"))
	var glove_id: String = str(_equipped_slots.get("glove", "glove_none"))

	var torso_spec: Dictionary = GARMENT_REGISTRY.get(torso_id, GARMENT_REGISTRY["royal_morningstar_surcoat"]) as Dictionary
	var cloak_spec: Dictionary = GARMENT_REGISTRY.get(cloak_id, GARMENT_REGISTRY["cloak_none"]) as Dictionary
	var bracer_spec: Dictionary = GARMENT_REGISTRY.get(bracer_id, GARMENT_REGISTRY["bracer_auto"]) as Dictionary
	var glove_spec: Dictionary = GARMENT_REGISTRY.get(glove_id, GARMENT_REGISTRY["glove_none"]) as Dictionary
	var eff_glove_style: String = str(glove_spec.get("glove_style", "none"))

	var t_fp: Dictionary = torso_spec.get("fp_override", {}) as Dictionary
	var c_fp: Dictionary = cloak_spec.get("fp_override", {}) as Dictionary
	var b_fp: Dictionary = bracer_spec.get("fp_override", {}) as Dictionary

	var sleeve_primary: Color = _arr_to_color(t_fp.get("sleeve_primary_tint", null), Color(0.165, 0.263, 0.400, 1.0))
	var sleeve_secondary: Color = _arr_to_color(t_fp.get("sleeve_secondary_tint", null), Color(0.894, 0.855, 0.776, 1.0))
	var sleeve_rough: float = clampf(float(t_fp.get("sleeve_roughness", 0.84)), 0.04, 1.0)
	var sleeve_metal: float = clampf(float(t_fp.get("sleeve_metallic", 0.02)), 0.0, 1.0)

	# Cloak fur/cuff accent (e.g. Frostpeak Fur Cloak lines the cuff with plush pale fur)
	var cuff_blend: float = clampf(float(c_fp.get("cuff_accent_blend", 0.0)), 0.0, 1.0)
	if cuff_blend > 0.001 and c_fp.has("cuff_secondary_tint"):
		var cloak_cuff: Color = _arr_to_color(c_fp.get("cuff_secondary_tint", null), sleeve_secondary)
		sleeve_secondary = sleeve_secondary.lerp(cloak_cuff, cuff_blend)
	sleeve_rough = clampf(sleeve_rough + float(c_fp.get("sleeve_roughness_delta", 0.0)), 0.04, 1.0)

	var trim_material: String = str(t_fp.get("trim_material", "gold"))
	var trim_tint: Color = _arr_to_color(t_fp.get("trim_tint", null), Color(0.898, 0.733, 0.322, 1.0))
	var trim_rough: float = clampf(float(t_fp.get("trim_roughness", 0.26)), 0.04, 1.0)
	var trim_metal: float = clampf(float(t_fp.get("trim_metallic", 0.90)), 0.0, 1.0)

	var vambrace_tint: Color = _arr_to_color(t_fp.get("vambrace_tint", null), Color(0.424, 0.243, 0.137, 1.0))
	var vambrace_rough: float = clampf(float(t_fp.get("vambrace_roughness", 0.72)), 0.04, 1.0)
	var vambrace_metal: float = clampf(float(t_fp.get("vambrace_metallic", 0.04)), 0.0, 1.0)
	var vambrace_gloss: float = clampf(float(t_fp.get("vambrace_wetness_gloss", 0.12)), 0.0, 1.0)

	if bool(b_fp.get("override_vambrace", false)):
		vambrace_tint = _arr_to_color(b_fp.get("vambrace_tint", null), vambrace_tint)
		vambrace_rough = clampf(float(b_fp.get("vambrace_roughness", vambrace_rough)), 0.04, 1.0)
		vambrace_metal = clampf(float(b_fp.get("vambrace_metallic", vambrace_metal)), 0.0, 1.0)
		vambrace_gloss = clampf(float(b_fp.get("vambrace_wetness_gloss", vambrace_gloss)), 0.0, 1.0)

	if bool(b_fp.get("override_trim", false)):
		trim_material = str(b_fp.get("trim_material", trim_material))
		trim_tint = _arr_to_color(b_fp.get("trim_tint", null), trim_tint)
		trim_rough = clampf(float(b_fp.get("trim_roughness", trim_rough)), 0.04, 1.0)
		trim_metal = clampf(float(b_fp.get("trim_metallic", trim_metal)), 0.0, 1.0)

	var env_gloss_boost: float = _environmental_wetness * 0.45
	vambrace_gloss = clampf(vambrace_gloss + float(c_fp.get("wetness_gloss_bonus", 0.0)) + env_gloss_boost, 0.0, 1.0)

	return {
		"source_torso": torso_id,
		"source_cloak": cloak_id,
		"source_bracer": bracer_id,
		"source_glove": glove_id,
		"glove_style": eff_glove_style,
		"sleeve_primary_tint": _color_to_arr(sleeve_primary),
		"sleeve_primary_hex": "#" + sleeve_primary.to_html(false),
		"sleeve_secondary_tint": _color_to_arr(sleeve_secondary),
		"sleeve_secondary_hex": "#" + sleeve_secondary.to_html(false),
		"sleeve_roughness": snappedf(sleeve_rough, 0.001),
		"sleeve_metallic": snappedf(sleeve_metal, 0.001),
		"trim_material": trim_material,
		"trim_tint": _color_to_arr(trim_tint),
		"trim_hex": "#" + trim_tint.to_html(false),
		"trim_roughness": snappedf(trim_rough, 0.001),
		"trim_metallic": snappedf(trim_metal, 0.001),
		"vambrace_tint": _color_to_arr(vambrace_tint),
		"vambrace_hex": "#" + vambrace_tint.to_html(false),
		"vambrace_roughness": snappedf(vambrace_rough, 0.001),
		"vambrace_metallic": snappedf(vambrace_metal, 0.001),
		"vambrace_wetness_gloss": snappedf(vambrace_gloss, 0.001),
		"skin_living_preserved": true,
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
		if not GARMENT_REGISTRY.has(item_id):
			continue
		var spec: Dictionary = GARMENT_REGISTRY[item_id] as Dictionary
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
		"attached": _attached,
		"sync_revision": _sync_revision,
		"equipped_slots": _equipped_slots.duplicate(true),
		"glove_style": _active_glove_style,
		"environmental_wetness": snappedf(_environmental_wetness, 0.001),
		"fp_sync_mode": _fp_last_sync_mode,
		"fp_synced_mesh_count": _fp_synced_mesh_count,
		"fp_material_overrides": _active_fp_overrides.duplicate(true),
		"equipment_stats": _active_stats.duplicate(true),
		"xpbd_cape_config": _active_cape_config.duplicate(true),
		"xpbd_cape_audit": _last_cape_audit.duplicate(true),
		"wearable_fitter_summary": fitter_summary,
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
	}


## Deterministic F9 Quick-Load restoration preserving equipped slots, 3P mounts,
## 1P sculpted sleeve/bracer material overrides, and authoritative stat totals with 0 leaks.
func import_state(data: Dictionary) -> bool:
	if data.is_empty():
		return false
	if int(data.get("schema_version", 0)) != SCHEMA_VERSION:
		return false
	var raw_slots: Variant = data.get("equipped_slots", null)
	if not (raw_slots is Dictionary):
		return false

	var next_slots: Dictionary = DEFAULT_EQUIPPED_SLOTS.duplicate(true)
	var slots_dict: Dictionary = raw_slots as Dictionary
	for slot: String in VALID_SLOTS:
		if slots_dict.has(slot):
			var resolved: String = resolve_garment_id(str(slots_dict[slot]), slot)
			if resolved.is_empty():
				return false
			next_slots[slot] = resolved

	_equipped_slots = next_slots
	_environmental_wetness = clampf(float(data.get("environmental_wetness", 0.0)), 0.0, 1.0)
	sync_all(false)
	return true


# ============================================================================
# Internal 3P WearableFitter + XpbdClothCollider Sync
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
	if not GARMENT_REGISTRY.has(item_id):
		return
	var spec: Dictionary = GARMENT_REGISTRY[item_id] as Dictionary
	var mount_slots: Array = spec.get("mount_slots", []) as Array
	if mount_slots.is_empty():
		return

	var body_radius: float = float(spec.get("body_radius", 0.28))
	var catalog_id: String = str(spec.get("catalog_entry_id", "")).strip_edges()
	var dims: Vector3 = _arr_to_vec3(spec.get("fallback_dims", null), Vector3(0.48, 0.56, 0.28))
	var primary_col: Color = _arr_to_color(spec.get("primary_color", null), Color(0.24, 0.34, 0.50, 1.0))
	var accent_col: Color = _arr_to_color(spec.get("accent_color", null), Color(0.84, 0.68, 0.28, 1.0))
	var fp_ovr: Dictionary = spec.get("fp_override", {}) as Dictionary
	var mat_rough: float = float(fp_ovr.get("vambrace_roughness", fp_ovr.get("sleeve_roughness", 0.80)))
	var mat_metal: float = float(fp_ovr.get("vambrace_metallic", fp_ovr.get("sleeve_metallic", 0.04)))

	var spawned: Array[Node3D] = []
	for mslot_raw: Variant in mount_slots:
		var mslot: String = str(mslot_raw)
		var g_node: Node3D = null
		if not catalog_id.is_empty() and mount_slots.size() == 1:
			g_node = _try_hydrate_catalog_3p_garment(catalog_id, item_id, mslot)
		if g_node == null:
			g_node = _build_sculpted_3p_garment_node(item_id, mslot, dims, primary_col, accent_col, mat_rough, mat_metal)
		g_node.set_meta("garment_id", item_id)
		g_node.set_meta("wardrobe_slot", slot)
		g_node.set_meta("wardrobe_sync_managed", true)
		_wearable_fitter.fit_wearable(_avatar_root, mslot, g_node, body_radius, item_id)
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


## Builds a sculpted multi-faceted ArrayMesh 3P garment piece (ZERO BoxMesh!).
func _build_sculpted_3p_garment_node(
	garment_id: String,
	mount_slot: String,
	dims: Vector3,
	primary_col: Color,
	accent_col: Color,
	roughness_val: float,
	metallic_val: float
) -> Node3D:
	var root := Node3D.new()
	root.name = "Wardrobe3P_%s_%s" % [mount_slot, garment_id]

	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)

	var is_bracer: bool = mount_slot.begins_with("forearm") or mount_slot.begins_with("bracer") or mount_slot.begins_with("vambrace")
	var is_glove: bool = mount_slot.begins_with("glove") or mount_slot.begins_with("gauntlet") or mount_slot.begins_with("hand")
	var is_cloak: bool = mount_slot == "cloak" or mount_slot == "cape"

	if is_glove:
		var rx_g: float = maxf(0.032, dims.x * 0.44)
		var rz_g: float = maxf(0.024, dims.z * 0.44)
		var half_g: float = maxf(0.045, dims.y * 0.48)
		_append_tapered_prism(st, Vector3(0.0, half_g, 0.0), Vector3(0.0, -half_g, 0.0), Vector2(rx_g, rz_g), Vector2(rx_g * 0.88, rz_g * 0.84), 10, primary_col, primary_col.darkened(0.14))
		_append_tapered_prism(st, Vector3(0.0, half_g * 0.92, 0.0), Vector3(0.0, half_g * 0.65, 0.0), Vector2(rx_g * 1.08, rz_g * 1.08), Vector2(rx_g * 1.04, rz_g * 1.04), 10, accent_col, accent_col.darkened(0.10))
	elif is_bracer:
		var r_top: float = maxf(0.036, dims.x * 0.50)
		var r_bot: float = maxf(0.030, dims.x * 0.42)
		var half_h: float = maxf(0.07, dims.y * 0.50)
		_append_tapered_prism(st, Vector3(0.0, half_h, 0.0), Vector3(0.0, -half_h, 0.0), Vector2(r_top, r_top), Vector2(r_bot, r_bot), 10, primary_col, primary_col.darkened(0.14))
		# Sculpted buckle bands & dorsal reinforcement ridge
		_append_tapered_prism(st, Vector3(0.0, half_h * 0.48, 0.0), Vector3(0.0, half_h * 0.30, 0.0), Vector2(r_top * 1.08, r_top * 1.08), Vector2(r_top * 1.06, r_top * 1.06), 10, accent_col, accent_col.darkened(0.10))
		_append_tapered_prism(st, Vector3(0.0, -half_h * 0.30, 0.0), Vector3(0.0, -half_h * 0.48, 0.0), Vector2(r_bot * 1.08, r_bot * 1.08), Vector2(r_bot * 1.06, r_bot * 1.06), 10, accent_col, accent_col.darkened(0.10))
	elif is_cloak:
		var w_top: float = maxf(0.24, dims.x * 0.82)
		var w_bot: float = maxf(0.32, dims.x * 1.12)
		var len_y: float = maxf(0.55, dims.y)
		var thick: float = maxf(0.025, dims.z * 0.50)
		_append_tapered_prism(
			st,
			Vector3(0.0, 0.04, -0.02),
			Vector3(0.0, 0.04 - len_y, -0.08),
			Vector2(w_top * 0.5, thick),
			Vector2(w_bot * 0.5, thick * 0.8),
			8,
			primary_col,
			primary_col.darkened(0.16)
		)
		# Shoulder collar trim
		_append_tapered_prism(
			st,
			Vector3(0.0, 0.07, -0.01),
			Vector3(0.0, 0.01, -0.02),
			Vector2(w_top * 0.54, thick * 1.35),
			Vector2(w_top * 0.52, thick * 1.25),
			8,
			accent_col,
			accent_col.darkened(0.12)
		)
	else:
		var rx_top: float = maxf(0.18, dims.x * 0.52)
		var rz_top: float = maxf(0.12, dims.z * 0.52)
		var rx_bot: float = maxf(0.16, dims.x * 0.46)
		var rz_bot: float = maxf(0.11, dims.z * 0.48)
		var half_h: float = maxf(0.22, dims.y * 0.50)
		_append_tapered_prism(
			st,
			Vector3(0.0, half_h, 0.0),
			Vector3(0.0, -half_h, 0.0),
			Vector2(rx_top, rz_top),
			Vector2(rx_bot, rz_bot),
			10,
			primary_col,
			primary_col.darkened(0.12)
		)
		# Collar & hem heraldic trim rings
		_append_tapered_prism(
			st,
			Vector3(0.0, half_h + 0.02, 0.0),
			Vector3(0.0, half_h - 0.04, 0.0),
			Vector2(rx_top * 0.72, rz_top * 0.78),
			Vector2(rx_top * 0.80, rz_top * 0.86),
			10,
			accent_col,
			accent_col.darkened(0.10)
		)
		_append_tapered_prism(
			st,
			Vector3(0.0, -half_h + 0.04, 0.0),
			Vector3(0.0, -half_h - 0.01, 0.0),
			Vector2(rx_bot * 1.04, rz_bot * 1.04),
			Vector2(rx_bot * 1.06, rz_bot * 1.06),
			10,
			accent_col,
			accent_col.darkened(0.12)
		)

	st.generate_normals()
	var mi := MeshInstance3D.new()
	mi.name = "SculptedGarmentMesh_%s" % mount_slot
	mi.mesh = st.commit()
	var mat := StandardMaterial3D.new()
	mat.vertex_color_use_as_albedo = true
	mat.roughness = clampf(roughness_val, 0.08, 0.96)
	mat.metallic = clampf(metallic_val, 0.0, 0.96)
	mi.material_override = mat
	root.add_child(mi)
	root.set_meta("hydrated_from", "sculpted_procedural_arraymesh")
	return root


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
	var cloak_spec: Dictionary = GARMENT_REGISTRY.get(cloak_id, GARMENT_REGISTRY["cloak_none"]) as Dictionary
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
	_last_cape_audit = step_cape_cloth(0.016, Vector3(0.3, 0.0, -1.2))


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
			var active_mat: Material = mi.material_override
			if active_mat == null and mi.mesh != null and mi.mesh.get_surface_count() > 0:
				active_mat = mi.get_active_material(0)

			if active_mat is ShaderMaterial:
				if _apply_to_fp_atlas_shader_mesh(
					mi,
					active_mat as ShaderMaterial,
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
				):
					saw_shader = true
					_fp_synced_mesh_count += 1
			else:
				var channel: String = _classify_procedural_fp_mesh_channel(mi.name)
				if not channel.is_empty():
					_apply_to_fp_standard_mesh(
						mi,
						channel,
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

	hands_root.set_meta("wardrobe_1p_sync_state", overrides.duplicate(true))
	hands_root.set_meta("wardrobe_1p_sync_mode", _fp_last_sync_mode)
	hands_root.set_meta("wardrobe_1p_synced_mesh_count", _fp_synced_mesh_count)


func _classify_procedural_fp_mesh_channel(node_name: String) -> String:
	var low: String = node_name.to_lower()
	# Modular 0.004m glove layers preserve their bespoke smoked-espresso + ochre stitch + brass snap PBR!
	if low.begins_with("glovehalffinger") or low.begins_with("glovefullleather"):
		return ""
	# Strictly preserve living hand skin meshes (BareHands, palm, thumb, fingers) untouched!
	if low.begins_with("barehands") or low.contains("palm") or low.contains("thumb") or low.contains("finger") or low.contains("skin"):
		return ""
	if low.contains("trim") or low.contains("buckle") or low.contains("brass") or low.contains("rivet"):
		return "trim"
	if low.contains("linen"):
		return "sleeve_secondary"
	if low.contains("sleeve") or low.contains("cuff"):
		return "sleeve"
	if low.contains("vambrace") or low.contains("bracer") or low.contains("wriststrap") or low.contains("leather"):
		return "vambrace"
	return ""


func _apply_to_fp_atlas_shader_mesh(
	mi: MeshInstance3D,
	base_sm: ShaderMaterial,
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

	sm.set_shader_parameter("wardrobe_override_enabled", true)
	sm.set_shader_parameter("sleeve_primary_tint", sleeve_primary)
	sm.set_shader_parameter("sleeve_secondary_tint", sleeve_secondary)
	sm.set_shader_parameter("sleeve_roughness", sleeve_rough)
	sm.set_shader_parameter("sleeve_metallic", sleeve_metal)
	sm.set_shader_parameter("trim_tint", trim_tint)
	sm.set_shader_parameter("trim_roughness", trim_rough)
	sm.set_shader_parameter("trim_metallic", trim_metal)
	sm.set_shader_parameter("vambrace_tint", vambrace_tint)
	sm.set_shader_parameter("vambrace_roughness", vambrace_rough)
	sm.set_shader_parameter("vambrace_metallic", vambrace_metal)
	sm.set_shader_parameter("vambrace_wetness_gloss", vambrace_gloss)
	sm.set_meta("wardrobe_1p_sync_state", overrides.duplicate(true))
	return true


func _apply_to_fp_standard_mesh(
	mi: MeshInstance3D,
	channel: String,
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

	var mat: StandardMaterial3D = _fp_std_mats.get(channel, null) as StandardMaterial3D
	if mat == null:
		mat = StandardMaterial3D.new()
		mat.resource_name = "Wardrobe1P_%s" % channel
		mat.vertex_color_use_as_albedo = true
		_fp_std_mats[channel] = mat

	match channel:
		"sleeve":
			mat.albedo_color = sleeve_primary
			mat.roughness = clampf(sleeve_rough, 0.04, 1.0)
			mat.metallic = clampf(sleeve_metal, 0.0, 1.0)
			mat.clearcoat_enabled = false
			mat.clearcoat = 0.0
			mat.set_meta("sleeve_secondary_tint", sleeve_secondary)
		"sleeve_secondary":
			mat.albedo_color = sleeve_secondary
			mat.roughness = clampf(lerpf(sleeve_rough, 0.72, 0.35), 0.04, 1.0)
			mat.metallic = clampf(sleeve_metal * 0.25, 0.0, 1.0)
			mat.clearcoat_enabled = false
			mat.clearcoat = 0.0
		"vambrace":
			mat.albedo_color = vambrace_tint
			mat.roughness = clampf(vambrace_rough, 0.04, 1.0)
			mat.metallic = clampf(vambrace_metal, 0.0, 1.0)
			mat.clearcoat_enabled = vambrace_gloss > 0.01
			mat.clearcoat = clampf(vambrace_gloss, 0.0, 1.0)
			mat.clearcoat_roughness = lerpf(0.28, 0.06, clampf(vambrace_gloss, 0.0, 1.0))
		"trim":
			mat.albedo_color = trim_tint
			mat.roughness = clampf(trim_rough, 0.04, 1.0)
			mat.metallic = clampf(trim_metal, 0.0, 1.0)
			mat.clearcoat_enabled = false
			mat.clearcoat = 0.0

	mat.set_meta("wardrobe_channel", channel)
	mat.set_meta("wardrobe_1p_sync_state", overrides.duplicate(true))
	mi.material_override = mat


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
// V04-WARDROBE-SYNC per-semantic-material 1P sleeve/trim/vambrace overrides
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

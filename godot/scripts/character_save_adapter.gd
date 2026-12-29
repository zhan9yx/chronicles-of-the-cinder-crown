class_name CharacterSaveAdapter
extends RefCounted

## WP-AC29: Lossless Versioned Character Save/Load & Legacy Migration Adapter.
##
## Bridges `SaveSlots` with `SeedSubsystemHub` / Rust `CharacterIdentityStore`
## (`rust/seed_core/src/character_v2/{identity_store,migration,transactions}.rs`)
## and Astra §19.1-§19.2 invariants:
## - Canonical schema v2 snapshots (`character_schema_version = 2`) sealed with
##   FIPS 180-4 SHA-256 digests (`character_digest_sha256` + `snapshot_digest_sha256`).
## - Lossless deterministic migration of legacy v0.1-v0.5 saves:
##   * Verifies historical payload digest before migrating when present.
##   * Normalizes legacy race aliases (`char_cinder`, `race_shield_dwarf`, etc.)
##     onto the 17 canonical `c2_rc_race_*` playable race IDs.
##   * Maps legacy 4-slot wardrobe states (`torso`, `cloak`, `bracer`, `glove`) and
##     flat item lists into concentric L1..L4 `EquipmentLoadout` layers.
##   * Replaces uncontextualized legacy `c3_ms_garment_suncrest_chancellor_surcoat`
##     defaults with deterministic culture-matched outfits derived from
##     `(world_seed, stable_id, generator_version)` while preserving named NPC
##     story pins (`story_override` / `preserve_story_equipment`) and player progress.
##   * Preserves missing/unrecognized asset IDs in `missingAssetGaps` without silent loss.
## - Fail-closed version & integrity checks: rejects future schema versions (`> 2`),
##   tampered digests, or malformed records with ZERO mutation to live committed state.
## - F5/F9 save-slot isolation with zero duplicate NPC regeneration on reload.

const CHARACTER_SCHEMA_VERSION: int = 2
const CANONICAL_RIG_VERSION_V2: String = "avatar20_face5_v2"
const CANONICAL_STYLE_ID: String = "teardown_v7_option3"
const V7_STYLE_VERSION: String = "v7_hybrid_final_v1"
const DEFAULT_CATALOG_VERSION: String = "2026.12.22-v2"
const LEGACY_CHANCELLOR_SURCOAT_ID: String = "c3_ms_garment_suncrest_chancellor_surcoat"
const LEGACY_FALLBACK_WORLD_SEED: String = "legacy_cinder_crown_default_seed"
const DEFAULT_GENERATOR_VERSION: int = 1
const HUB_EXPECTED_SCHEMA_VERSION: int = 1
const NpcOutfit = preload("res://scripts/seed_npc_outfit.gd")
const CosmeticsV7 = preload("res://scripts/studio_stage_cosmetics.gd")
const FitterV7 = preload("res://scripts/wearable_fitter.gd")
const VALID_SEXES: Array[String] = ["male", "female"]
const VALID_AGE_COHORTS: Array[String] = ["child", "young_adult", "adult", "middle_aged", "elder"]
const VALID_V7_EXPRESSIONS: Array[String] = [
	"neutral", "happy", "laugh", "angry", "determined", "surprised",
	"sad", "smirk", "fear", "sleepy", "talking", "blink_closed",
]

const HEIGHT_PERMILLE_MIN: int = 880
const HEIGHT_PERMILLE_MAX: int = 1140
const BODY_MORPH_PERMILLE_MIN: int = 750
const BODY_MORPH_PERMILLE_MAX: int = 1350
const HEIGHT_CM_MIN: int = 80
const HEIGHT_CM_MAX: int = 260

const PROTECTED_BODY_MASK_REGIONS: Array[String] = [
	"HEAD",
	"NECK",
	"HAND_L",
	"HAND_R",
]

const VALID_EYE_PUPIL_STYLES: Array[String] = [
	"round",
	"vertical_slit",
	"horizontal_rect",
	"glowing_core",
]

const DEFAULT_FACE_STYLE: String = "v7_option3"
const VALID_FACE_STYLES: Array[String] = [
	"v7_option3",
]
const LEGACY_MIGRATABLE_FACE_STYLES: Array[String] = [
	"sculpted_c3",
	"planar_noir",
	"option_a",
	"option_b",
]

const DEFAULT_EYE_SHAPE_ID: String = "almond_neutral_01"
const DEFAULT_NOSE_STYLE_ID: String = "straight_classic_01"
const DEFAULT_MOUTH_STYLE_ID: String = "balanced_neutral_01"

const VALID_EYE_SHAPE_IDS: Array[String] = [
	"almond_neutral_01",
	"phoenix_upturned_02",
	"deep_hooded_03",
	"wide_bright_04",
	"narrow_hawk_05",
	"soft_droop_06",
]

const VALID_NOSE_STYLE_IDS: Array[String] = [
	"straight_classic_01",
	"aquiline_bridge_02",
	"broad_hearth_03",
	"upturned_button_04",
	"long_refined_05",
	"veteran_ridge_06",
]

const VALID_MOUTH_STYLE_IDS: Array[String] = [
	"balanced_neutral_01",
	"full_warm_02",
	"firm_stern_03",
	"slight_smirk_04",
	"fanged_orcish_05",
	"delicate_bow_06",
]

const VALID_FACE_ACCESSORY_IDS: Array[String] = [
	"acc_monocle_brass_01",
	"acc_eyepatch_left_01",
	"acc_tinker_goggles_01",
	"acc_forehead_chain_01",
	"acc_iron_halfmask_01",
	"acc_scholar_spectacles_01",
]

const VALID_BODY_ARCHETYPES: Array[String] = [
	"petite",
	"standard",
	"stout",
]

const WAVE8B_MISFILED_HAIR_IDS: Array[String] = [
	"c6_rc_hair_fluffy_curled_bun",
	"c6_rc_hair_high_ponytail",
	"c6_rc_hair_shoulder_long",
	"c6_rc_hair_sidepart_fringe",
	"c6_rc_hair_twin_braids",
	"c6_rc_hair_wavy_short",
	"c6_rc_hair_wolftail_shag",
	"c6_rc_hair_woodpin_updo",
	"c7_cloth_hair_braided_silk_plait",
	"c7_cloth_hair_choppy_bangs_long",
	"c7_cloth_hair_high_long_ponytail",
	"c7_cloth_hair_high_swordsman_topknot",
	"c7_cloth_hair_shoulder_twin_braids",
	"c7_cloth_hair_straight_back_long",
	"c7_cloth_hair_twin_loop_ear_plaits",
	"c7_cloth_hair_wavy_flowing_locks",
]

const LEGACY_RACE_ALIASES: Dictionary = {
	"char_cinder": "c2_rc_race_morningstar_human",
	"race_morningstar_human": "c2_rc_race_morningstar_human",
	"morningstar_human": "c2_rc_race_morningstar_human",
	"morningstar": "c2_rc_race_morningstar_human",
	"human": "c2_rc_race_morningstar_human",
	"c2_rc_race_morningstar_human": "c2_rc_race_morningstar_human",
	"race_steppe_nomad": "c2_rc_race_steppe_nomad_human",
	"race_steppe_nomad_human": "c2_rc_race_steppe_nomad_human",
	"steppe_nomad": "c2_rc_race_steppe_nomad_human",
	"steppe_nomad_human": "c2_rc_race_steppe_nomad_human",
	"c2_rc_race_steppe_nomad_human": "c2_rc_race_steppe_nomad_human",
	"race_wood_elf": "c2_rc_race_wood_elf",
	"wood_elf": "c2_rc_race_wood_elf",
	"elf": "c2_rc_race_wood_elf",
	"c2_rc_race_wood_elf": "c2_rc_race_wood_elf",
	"race_astral_high_elf": "c2_rc_race_astral_high_elf",
	"astral_high_elf": "c2_rc_race_astral_high_elf",
	"high_elf": "c2_rc_race_astral_high_elf",
	"c2_rc_race_astral_high_elf": "c2_rc_race_astral_high_elf",
	"race_underdark_drow": "c2_rc_race_underdark_drow",
	"underdark_drow": "c2_rc_race_underdark_drow",
	"drow": "c2_rc_race_underdark_drow",
	"c2_rc_race_underdark_drow": "c2_rc_race_underdark_drow",
	"char_artisan": "c2_rc_race_copperanvil_shield_dwarf",
	"race_shield_dwarf": "c2_rc_race_copperanvil_shield_dwarf",
	"race_copperanvil_shield_dwarf": "c2_rc_race_copperanvil_shield_dwarf",
	"shield_dwarf": "c2_rc_race_copperanvil_shield_dwarf",
	"dwarf": "c2_rc_race_copperanvil_shield_dwarf",
	"c2_rc_race_copperanvil_shield_dwarf": "c2_rc_race_copperanvil_shield_dwarf",
	"race_deepforge_gold_dwarf": "c2_rc_race_deepforge_gold_dwarf",
	"deepforge_gold_dwarf": "c2_rc_race_deepforge_gold_dwarf",
	"gold_dwarf": "c2_rc_race_deepforge_gold_dwarf",
	"c2_rc_race_deepforge_gold_dwarf": "c2_rc_race_deepforge_gold_dwarf",
	"char_ranger": "c2_rc_race_rivervale_lightfoot_halfling",
	"race_rivervale_halfling": "c2_rc_race_rivervale_lightfoot_halfling",
	"race_rivervale_lightfoot_halfling": "c2_rc_race_rivervale_lightfoot_halfling",
	"rivervale_halfling": "c2_rc_race_rivervale_lightfoot_halfling",
	"halfling": "c2_rc_race_rivervale_lightfoot_halfling",
	"c2_rc_race_rivervale_lightfoot_halfling": "c2_rc_race_rivervale_lightfoot_halfling",
	"race_clockwork_gnome": "c2_rc_race_clockwork_rock_gnome",
	"race_clockwork_rock_gnome": "c2_rc_race_clockwork_rock_gnome",
	"clockwork_gnome": "c2_rc_race_clockwork_rock_gnome",
	"gnome": "c2_rc_race_clockwork_rock_gnome",
	"c2_rc_race_clockwork_rock_gnome": "c2_rc_race_clockwork_rock_gnome",
	"race_diplomat_half_elf": "c2_rc_race_diplomat_half_elf",
	"diplomat_half_elf": "c2_rc_race_diplomat_half_elf",
	"half_elf": "c2_rc_race_diplomat_half_elf",
	"c2_rc_race_diplomat_half_elf": "c2_rc_race_diplomat_half_elf",
	"race_ironthorn_half_orc": "c2_rc_race_ironthorn_half_orc",
	"ironthorn_half_orc": "c2_rc_race_ironthorn_half_orc",
	"half_orc": "c2_rc_race_ironthorn_half_orc",
	"c2_rc_race_ironthorn_half_orc": "c2_rc_race_ironthorn_half_orc",
	"race_dawn_aasimar": "c2_rc_race_dawn_aasimar",
	"dawn_aasimar": "c2_rc_race_dawn_aasimar",
	"aasimar": "c2_rc_race_dawn_aasimar",
	"c2_rc_race_dawn_aasimar": "c2_rc_race_dawn_aasimar",
	"race_cinder_tiefling": "c2_rc_race_cinder_tiefling",
	"cinder_tiefling": "c2_rc_race_cinder_tiefling",
	"tiefling": "c2_rc_race_cinder_tiefling",
	"c2_rc_race_cinder_tiefling": "c2_rc_race_cinder_tiefling",
	"race_ancient_dragonborn": "c2_rc_race_ancient_dragonborn",
	"ancient_dragonborn": "c2_rc_race_ancient_dragonborn",
	"dragonborn": "c2_rc_race_ancient_dragonborn",
	"c2_rc_race_ancient_dragonborn": "c2_rc_race_ancient_dragonborn",
	"race_frostspine_goliath": "c2_rc_race_frostspine_goliath",
	"frostspine_goliath": "c2_rc_race_frostspine_goliath",
	"goliath": "c2_rc_race_frostspine_goliath",
	"c2_rc_race_frostspine_goliath": "c2_rc_race_frostspine_goliath",
	"race_astral_bladekin": "c2_rc_race_astral_bladekin",
	"astral_bladekin": "c2_rc_race_astral_bladekin",
	"c2_rc_race_astral_bladekin": "c2_rc_race_astral_bladekin",
	"race_sporelight_myconid_kin": "c2_rc_race_sporelight_myconid_kin",
	"sporelight_myconid_kin": "c2_rc_race_sporelight_myconid_kin",
	"myconid_kin": "c2_rc_race_sporelight_myconid_kin",
	"myconid": "c2_rc_race_sporelight_myconid_kin",
	"c2_rc_race_sporelight_myconid_kin": "c2_rc_race_sporelight_myconid_kin",
}

const LEGACY_GARMENT_ALIASES: Dictionary = {
	"royal_morningstar_surcoat": LEGACY_CHANCELLOR_SURCOAT_ID,
	"royal_blue_surcoat": LEGACY_CHANCELLOR_SURCOAT_ID,
	"morningstar_surcoat": LEGACY_CHANCELLOR_SURCOAT_ID,
	"c3_ms_garment_suncrest_chancellor_surcoat": LEGACY_CHANCELLOR_SURCOAT_ID,
	"guild_artisan_leather_vest": "c3_ca_garment_runesmith_leather_apron_coat",
	"artisan_leather_vest": "c3_ca_garment_runesmith_leather_apron_coat",
	"guild_leather_vest": "c3_ca_garment_runesmith_leather_apron_coat",
	"c3_ca_garment_runesmith_leather_apron_coat": "c3_ca_garment_runesmith_leather_apron_coat",
	"harbor_mariner_oilskin_coat": "c3_gh_garment_corsair_admiral_sea_coat",
	"c3_gh_garment_corsair_admiral_sea_coat": "c3_gh_garment_corsair_admiral_sea_coat",
	"vanguard_ironplate_cuirass": "c2_ward_upper_copperanvil_riveted_forgecoat",
	"c2_ward_upper_copperanvil_riveted_forgecoat": "c2_ward_upper_copperanvil_riveted_forgecoat",
	"morningstar_heraldic_halfcape": "c2_ward_cloak_morningstar_heraldic_halfcape",
	"c2_ward_cloak_morningstar_heraldic_halfcape": "c2_ward_cloak_morningstar_heraldic_halfcape",
	"emerald_ranger_tunic": "c2_ward_upper_emerald_starweave_tunic",
	"frostpeak_fur_cloak": "cloak_maritime_watch_short_oilcape",
	"bare_traveler_linen": "upper_common_traveler_linen_tunic",
}

const KNOWN_LEGACY_GARMENTS: Array[String] = [
	"c3_ms_garment_suncrest_chancellor_surcoat",
	"c3_ca_garment_runesmith_leather_apron_coat",
	"c3_gh_garment_corsair_admiral_sea_coat",
	"c2_ward_upper_copperanvil_riveted_forgecoat",
	"c2_ward_cloak_morningstar_heraldic_halfcape",
	"c2_ward_upper_emerald_starweave_tunic",
	"cloak_maritime_watch_short_oilcape",
	"upper_common_traveler_linen_tunic",
	"vanguard_ironclad_vambraces",
	"artisan_stitched_leather_bracers",
	"mariner_waxed_cuff_bracers",
	"linen_wrist_wraps",
	"ranger_half_finger_gloves",
	"artisan_half_finger_gloves",
	"knight_full_leather_gloves",
	"vanguard_armored_gauntlets",
	"steppe_deel_inner",
	"steppe_deel_outer",
	"steppe_deel_coat_a",
	"steppe_falconer_vest",
	"steppe_fur_felt_hat",
	"steppe_iron_helm",
	"steppe_deel_boots",
	"steppe_falconer_halfcape",
	"steppe_falconer_gauntlet_b",
	"steppe_riding_trousers",
]

const LEGACY_EMPTY_SENTINELS: Array[String] = [
	"",
	"none",
	"null",
	"empty",
	"cloak_none",
	"glove_none",
	"bracer_none",
	"bracer_auto",
]

const MOUNT_EXCLUSIVE_GROUPS: Dictionary = {
	"hair": "scalp_hair",
	"hat": "head_crown_wear",
	"helmet": "head_crown_wear",
	"crown": "head_crown_wear",
	"eyes": "face_eyes",
	"mask": "face_lower_mask",
	"ear.L": "ear_L",
	"ear.R": "ear_R",
	"horn.L": "horn_L",
	"horn.R": "horn_R",
	"under_top": "torso_L1",
	"outer_top": "torso_L2",
	"armor_chest": "torso_L3",
	"under_bottom": "legs_L1",
	"outer_bottom": "legs_L2",
	"skirt": "pelvis_skirt",
	"greaves": "legs_L3_greaves",
	"belt": "waist_center",
	"belt.L": "waist_L",
	"belt.R": "waist_R",
	"apron": "waist_apron",
	"cape": "back_cape",
	"shawl": "shoulder_shawl",
	"back_accessory": "back_pack",
	"foot.L": "foot_L",
	"foot.R": "foot_R",
	"bracer.L": "bracer_L",
	"bracer.R": "bracer_R",
	"glove.L": "glove_L",
	"glove.R": "glove_R",
}

const FALLBACK_CULTURAL_OUTFITS: Dictionary = {
	"freeport:harbor": [
		{
			"id": "freeport_harbor_sailor",
			"pieces": [
				{"garmentId": "upper_maritime_sailor_striped_shirt", "hostSlot": "upper_outfit", "mountSlots": ["outer_top"], "layer": 2},
				{"garmentId": "lower_maritime_sailor_wide_pants", "hostSlot": "lower_outfit", "mountSlots": ["outer_bottom"], "layer": 2},
				{"garmentId": "waist_maritime_anchor_buckle_belt", "hostSlot": "waist_ornament", "mountSlots": ["belt"], "layer": 3},
				{"garmentId": "shoe_maritime_deckhand_rope_sandals", "hostSlot": "footwear_shoes", "mountSlots": ["foot.L", "foot.R"], "layer": 2},
			],
		},
		{
			"id": "freeport_harbor_dockwright",
			"pieces": [
				{"garmentId": "c11_wda_hum_harbor_striped_shirt", "hostSlot": "upper_outfit", "mountSlots": ["outer_top"], "layer": 2},
				{"garmentId": "lower_maritime_dockwright_kneepad_pants", "hostSlot": "lower_outfit", "mountSlots": ["outer_bottom"], "layer": 2},
				{"garmentId": "waist_common_brass_buckle_leather_belt", "hostSlot": "waist_ornament", "mountSlots": ["belt"], "layer": 3},
				{"garmentId": "c4_gh_garment_tarred_canvas_deck_turnboots", "hostSlot": "footwear_shoes", "mountSlots": ["foot.L", "foot.R"], "layer": 2},
			],
		},
	],
	"freeport:merchant": [
		{
			"id": "freeport_merchant_silk_coat",
			"pieces": [
				{"garmentId": "c7_wzone_trade_silk_collar_coat", "hostSlot": "upper_outfit", "mountSlots": ["outer_top"], "layer": 2},
				{"garmentId": "c2_ward_lower_morningstar_pleated_breeches", "hostSlot": "lower_outfit", "mountSlots": ["outer_bottom"], "layer": 2},
				{"garmentId": "c5_wrd_waist_embossed_buckle_brocade_sash", "hostSlot": "waist_ornament", "mountSlots": ["belt"], "layer": 3},
				{"garmentId": "shoe_common_merchant_clean_brogues", "hostSlot": "footwear_shoes", "mountSlots": ["foot.L", "foot.R"], "layer": 2},
			],
		},
	],
	"freeport:smith": [
		{
			"id": "freeport_smith_riveted_forgecoat",
			"pieces": [
				{"garmentId": "c2_ward_upper_copperanvil_riveted_forgecoat", "hostSlot": "upper_outfit", "mountSlots": ["outer_top"], "layer": 2},
				{"garmentId": "lower_common_work_canvas_trousers", "hostSlot": "lower_outfit", "mountSlots": ["outer_bottom"], "layer": 2},
				{"garmentId": "shoe_common_work_leather_boots", "hostSlot": "footwear_shoes", "mountSlots": ["foot.L", "foot.R"], "layer": 2},
			],
		},
	],
	"copperanvil:smith": [
		{
			"id": "freeport_smith_riveted_forgecoat",
			"pieces": [
				{"garmentId": "c2_ward_upper_copperanvil_riveted_forgecoat", "hostSlot": "upper_outfit", "mountSlots": ["outer_top"], "layer": 2},
				{"garmentId": "lower_common_work_canvas_trousers", "hostSlot": "lower_outfit", "mountSlots": ["outer_bottom"], "layer": 2},
				{"garmentId": "shoe_common_work_leather_boots", "hostSlot": "footwear_shoes", "mountSlots": ["foot.L", "foot.R"], "layer": 2},
			],
		},
	],
	"steppe_nomad:scout": [
		{
			"id": "steppe_deel_a",
			"pieces": [
				{"garmentId": "steppe_deel_inner", "hostSlot": "upper_outfit", "mountSlots": ["under_top"], "layer": 1},
				{"garmentId": "steppe_deel_outer", "hostSlot": "upper_outfit", "mountSlots": ["outer_top"], "layer": 2},
				{"garmentId": "c2_ward_lower_steppe_embroidered_riding_trousers", "hostSlot": "lower_outfit", "mountSlots": ["outer_bottom"], "layer": 2},
				{"garmentId": "steppe_deel_belt", "hostSlot": "waist_ornament", "mountSlots": ["belt"], "layer": 3},
				{"garmentId": "steppe_deel_boots", "hostSlot": "footwear_shoes", "mountSlots": ["foot.L", "foot.R"], "layer": 2},
			],
		},
		{
			"id": "steppe_falconer_b",
			"pieces": [
				{"garmentId": "steppe_falconer_inner", "hostSlot": "upper_outfit", "mountSlots": ["under_top"], "layer": 1},
				{"garmentId": "steppe_falconer_breeches", "hostSlot": "lower_outfit", "mountSlots": ["outer_bottom"], "layer": 2},
				{"garmentId": "steppe_falconer_vest", "hostSlot": "upper_outfit", "mountSlots": ["armor_chest"], "layer": 3},
				{"garmentId": "steppe_falconer_boots", "hostSlot": "footwear_shoes", "mountSlots": ["foot.L", "foot.R"], "layer": 2},
			],
		},
	],
	"morningstar:chancellor": [
		{
			"id": "morningstar_chancellor_regalia",
			"pieces": [
				{"garmentId": LEGACY_CHANCELLOR_SURCOAT_ID, "hostSlot": "upper_outfit", "mountSlots": ["outer_top"], "layer": 2},
				{"garmentId": "c2_ward_lower_morningstar_pleated_breeches", "hostSlot": "lower_outfit", "mountSlots": ["outer_bottom"], "layer": 2},
				{"garmentId": "shoe_common_merchant_clean_brogues", "hostSlot": "footwear_shoes", "mountSlots": ["foot.L", "foot.R"], "layer": 2},
			],
		},
	],
	"freeport:civilian": [
		{
			"id": "freeport_civilian_linen_tunic",
			"pieces": [
				{"garmentId": "upper_common_traveler_linen_tunic", "hostSlot": "upper_outfit", "mountSlots": ["outer_top"], "layer": 2},
				{"garmentId": "lower_common_work_canvas_trousers", "hostSlot": "lower_outfit", "mountSlots": ["outer_bottom"], "layer": 2},
				{"garmentId": "shoe_common_work_leather_boots", "hostSlot": "footwear_shoes", "mountSlots": ["foot.L", "foot.R"], "layer": 2},
			],
		},
	],
}

const DEFAULT_HAIRSTYLES: Array[String] = [
	"c6_rc_hair_wavy_short",
	"c6_rc_hair_sidepart_fringe",
	"c6_rc_hair_shoulder_long",
	"c6_rc_hair_high_ponytail",
	"c6_rc_hair_twin_braids",
	"c6_rc_hair_woodpin_updo",
	"steppe_braid_03",
	"steppe_topknot_01",
]

const DEFAULT_SKIN_TONES: Array[String] = [
	"#e0b899",
	"#d2a17c",
	"#c48d69",
	"#a97452",
	"#8d5b3e",
	"#edd0b7",
]

const DEFAULT_HAIR_COLORS: Array[String] = [
	"#2a1d15",
	"#4a3121",
	"#6e4b30",
	"#9c7848",
	"#5c2c20",
	"#353842",
]

const DEFAULT_IRIS_COLORS: Array[String] = [
	"#3b5d7a",
	"#4e6b3c",
	"#6b472a",
	"#524b6e",
	"#2f6c68",
	"#7a5a2b",
]

var _slot_id: String = "default"
var _world_seed: String = "cinder_crown_default_seed"
var _catalog_version: String = DEFAULT_CATALOG_VERSION
var _committed_records: Dictionary = {} # stable_id -> canonical CharacterRecord dict
var _player_progress: Dictionary = {}
var _npc_outfits: Dictionary = {}
var _committed_character_digest: String = ""
var _committed_snapshot_digest: String = ""
var _last_migration_summary: Dictionary = {}

var _cultural_wardrobes_loaded: bool = false
var _cultural_outfits_by_id: Dictionary = {}
var _cultural_pools: Array[Dictionary] = []
var _known_wardrobe_garment_ids: Dictionary = {}


func _init() -> void:
	_recompute_committed_digests()


static func write_quicksave_json(save_node: Node, path: String, raw_text: String) -> Dictionary:
	var absolute: String = ProjectSettings.globalize_path(path)
	if is_instance_valid(save_node) and save_node.has_method("write_quicksave_json"):
		var receipt: Dictionary = save_node.call("write_quicksave_json", absolute, raw_text)
		receipt["path"] = path
		return receipt

	var parser := JSON.new()
	if parser.parse(raw_text) != OK or not (parser.data is Dictionary):
		return {"ok": false, "reason": "corrupt_save_json", "path": path}
	var error: Error = DirAccess.make_dir_recursive_absolute(absolute.get_base_dir())
	if error != OK and error != ERR_ALREADY_EXISTS:
		return {"ok": false, "reason": "mkdir_failed", "path": path, "error_code": error}

	var temporary: String = "%s.%d.%d.tmp" % [absolute, OS.get_process_id(), Time.get_ticks_usec()]
	var file: FileAccess = FileAccess.open(temporary, FileAccess.WRITE)
	if file == null:
		return {"ok": false, "reason": "file_open_failed", "path": path}
	file.store_string(raw_text)
	file.flush()
	error = file.get_error()
	file.close()
	if error == OK:
		error = DirAccess.rename_absolute(temporary, absolute)
	if error != OK:
		DirAccess.remove_absolute(temporary)
		return {"ok": false, "reason": "save_write_failed", "path": path, "error_code": error}
	return {"ok": true, "path": path}


static func read_quicksave_json(save_node: Node, path: String) -> Dictionary:
	if is_instance_valid(save_node) and save_node.has_method("read_quicksave_json"):
		var receipt: Dictionary = save_node.call("read_quicksave_json", ProjectSettings.globalize_path(path))
		receipt["path"] = path
		return receipt
	if not FileAccess.file_exists(path):
		return {"ok": false, "reason": "save_not_found", "path": path}
	var file: FileAccess = FileAccess.open(path, FileAccess.READ)
	if file == null:
		return {"ok": false, "reason": "save_read_failed", "path": path}
	var raw_text: String = file.get_as_text()
	file.close()
	return {"ok": true, "path": path, "raw_text": raw_text}


# =============================================================================
# Canonical JSON, Hashing & Hygiene Utilities
# =============================================================================

static func canonicalize_json(value: Variant) -> Variant:
	if value is Dictionary:
		var src: Dictionary = value as Dictionary
		var keys: Array = src.keys()
		keys.sort_custom(func(a: Variant, b: Variant) -> bool: return str(a) < str(b))
		var out: Dictionary = {}
		for k: Variant in keys:
			out[str(k)] = canonicalize_json(src[k])
		return out
	if value is Array:
		var arr: Array = []
		for item: Variant in value as Array:
			arr.append(canonicalize_json(item))
		return arr
	if value is PackedStringArray:
		var s_arr: Array = []
		for s: String in value as PackedStringArray:
			s_arr.append(s)
		return s_arr
	if value is float:
		var f: float = value
		if is_finite(f) and f == floor(f) and abs(f) <= 9007199254740991.0:
			return int(f)
		return f
	return value


static func canonical_json_string(value: Variant) -> String:
	return JSON.stringify(canonicalize_json(value))


static func sha256_hex_string(text: String) -> String:
	var ctx: HashingContext = HashingContext.new()
	ctx.start(HashingContext.HASH_SHA256)
	ctx.update(text.to_utf8_buffer())
	return ctx.finish().hex_encode()


static func compute_canonical_digest(value: Variant) -> String:
	return sha256_hex_string(canonical_json_string(value))


static func contains_forbidden_text_hygiene(text: String) -> bool:
	if text.contains(" \u00b7 "):
		return true
	for i: int in range(text.length()):
		var cp: int = text.unicode_at(i)
		if (cp >= 0x1F300 and cp <= 0x1FAFF) or (cp >= 0x2600 and cp <= 0x27BF):
			return true
	return false


static func is_valid_slug(value: String) -> bool:
	var n: int = value.length()
	if n < 2 or n > 96:
		return false
	if contains_forbidden_text_hygiene(value):
		return false
	for i: int in range(n):
		var cp: int = value.unicode_at(i)
		var is_alnum: bool = (cp >= 97 and cp <= 122) or (cp >= 48 and cp <= 57)
		var is_sep: bool = (cp == 95 or cp == 46 or cp == 58 or cp == 45) # _ . : -
		if i == 0 or i == n - 1:
			if not is_alnum:
				return false
		elif not (is_alnum or is_sep):
			return false
	return true


static func is_valid_hex_color(value: String) -> bool:
	if value.length() != 7 or not value.begins_with("#"):
		return false
	for i: int in range(1, 7):
		var cp: int = value.unicode_at(i)
		var is_hex: bool = (
			(cp >= 48 and cp <= 57)
			or (cp >= 65 and cp <= 70)
			or (cp >= 97 and cp <= 102)
		)
		if not is_hex:
			return false
	return true


static func _sanitize_to_slug(prefix: String, raw: String) -> String:
	var out: String = ""
	for i: int in range(raw.length()):
		var ch: String = raw.substr(i, 1).to_lower()
		var cp: int = ch.unicode_at(0)
		if (cp >= 97 and cp <= 122) or (cp >= 48 and cp <= 57) or cp == 95 or cp == 46 or cp == 58 or cp == 45:
			out += ch
		elif ch == " " or ch == "/" or ch == "\\":
			out += "_"
	while out.length() > 0:
		var first_cp: int = out.unicode_at(0)
		if (first_cp >= 97 and first_cp <= 122) or (first_cp >= 48 and first_cp <= 57):
			break
		out = out.substr(1)
	while out.length() > 0:
		var last_cp: int = out.unicode_at(out.length() - 1)
		if (last_cp >= 97 and last_cp <= 122) or (last_cp >= 48 and last_cp <= 57):
			break
		out = out.substr(0, out.length() - 1)
	if out.length() >= 2 and out.length() <= 96 and is_valid_slug(out):
		return out
	var digest: String = sha256_hex_string(raw)
	return "%s_%s" % [prefix, digest.substr(0, 12)]


static func _make_safe_instance_id(stable_id: String, garment_id: String) -> String:
	var raw: String = "inst:%s:%s" % [stable_id, garment_id]
	if raw.length() <= 96 and is_valid_slug(raw):
		return raw
	var digest: String = sha256_hex_string(raw)
	var clean_prefix: String = _sanitize_to_slug("npc", stable_id).substr(0, 24)
	return "inst:%s:%s" % [clean_prefix, digest.substr(0, 16)]


static func _hash_pick_index(seed_key: String, modulo: int) -> int:
	if modulo <= 1:
		return 0
	var hex_str: String = sha256_hex_string(seed_key)
	var val: int = hex_str.substr(0, 12).hex_to_int()
	if val < 0:
		val = -val
	return val % modulo


static func _hash_u53(seed_key: String) -> int:
	var hex_str: String = sha256_hex_string(seed_key)
	var val: int = hex_str.substr(0, 13).hex_to_int()
	if val < 0:
		val = -val
	return val % 9007199254740991


# =============================================================================
# Cultural Wardrobe Catalog Loader (Mirrors data/characters/cultural_wardrobes.json)
# =============================================================================

func _ensure_cultural_wardrobes_loaded() -> void:
	if _cultural_wardrobes_loaded:
		return
	_cultural_wardrobes_loaded = true
	_cultural_outfits_by_id.clear()
	_cultural_pools.clear()
	_known_wardrobe_garment_ids.clear()

	for gid: String in KNOWN_LEGACY_GARMENTS:
		_known_wardrobe_garment_ids[gid] = true

	var candidate_paths: Array[String] = [
		ProjectSettings.globalize_path("res://").path_join("../data/characters/cultural_wardrobes.json"),
		"res://data/characters/cultural_wardrobes.json",
	]
	for p: String in candidate_paths:
		if not FileAccess.file_exists(p):
			continue
		var txt: String = FileAccess.get_file_as_string(p)
		if txt.is_empty():
			continue
		var parsed: Variant = JSON.parse_string(txt)
		if not (parsed is Dictionary):
			continue
		var root_d: Dictionary = parsed as Dictionary
		if root_d.has("catalogVersion"):
			var cv: String = str(root_d["catalogVersion"]).strip_edges()
			if not cv.is_empty():
				_catalog_version = cv
		var outfits_v: Variant = root_d.get("outfitDefinitions", [])
		if outfits_v is Array:
			for o_v: Variant in outfits_v as Array:
				if not (o_v is Dictionary):
					continue
				var o: Dictionary = o_v as Dictionary
				var oid: String = str(o.get("id", "")).strip_edges()
				if oid.is_empty():
					continue
				_cultural_outfits_by_id[oid] = o
				var pieces_v: Variant = o.get("pieces", [])
				if pieces_v is Array:
					for piece_v: Variant in pieces_v as Array:
						if piece_v is Dictionary:
							var pgid: String = str((piece_v as Dictionary).get("garmentId", "")).strip_edges()
							if not pgid.is_empty():
								_known_wardrobe_garment_ids[pgid] = true
		var acc_v: Variant = root_d.get("accessoryPools", {})
		if acc_v is Dictionary:
			for pool_v: Variant in (acc_v as Dictionary).values():
				if pool_v is Array:
					for opt_v: Variant in pool_v as Array:
						if opt_v is Dictionary and (opt_v as Dictionary).get("garmentId", null) != null:
							var agid: String = str((opt_v as Dictionary)["garmentId"]).strip_edges()
							if not agid.is_empty():
								_known_wardrobe_garment_ids[agid] = true
		var pools_v: Variant = root_d.get("culturalPools", [])
		if pools_v is Array:
			for pool_entry: Variant in pools_v as Array:
				if pool_entry is Dictionary:
					_cultural_pools.append(pool_entry as Dictionary)
		break

	if _cultural_outfits_by_id.is_empty():
		for key_v: Variant in FALLBACK_CULTURAL_OUTFITS.keys():
			var outfits_arr: Array = FALLBACK_CULTURAL_OUTFITS[key_v] as Array
			for o_fb: Variant in outfits_arr:
				if o_fb is Dictionary:
					var od: Dictionary = o_fb as Dictionary
					_cultural_outfits_by_id[str(od["id"])] = od
					for piece_fb: Variant in od.get("pieces", []) as Array:
						if piece_fb is Dictionary:
							_known_wardrobe_garment_ids[str((piece_fb as Dictionary).get("garmentId", ""))] = true


# =============================================================================
# Legacy Alias, Race & Slot Normalizers (1:1 Parity with Rust migration.rs)
# =============================================================================

static func normalize_legacy_race_id(raw: String) -> Dictionary:
	var clean: String = raw.strip_edges().to_lower()
	if clean.is_empty():
		return {"race_id": "c2_rc_race_morningstar_human", "recognized": false}
	if LEGACY_RACE_ALIASES.has(clean):
		return {"race_id": str(LEGACY_RACE_ALIASES[clean]), "recognized": true}
	return {"race_id": "c2_rc_race_morningstar_human", "recognized": false}


static func resolve_legacy_garment_alias(raw_id: String) -> String:
	var clean: String = raw_id.strip_edges()
	var lower: String = clean.to_lower()
	if LEGACY_GARMENT_ALIASES.has(lower):
		return str(LEGACY_GARMENT_ALIASES[lower])
	return clean


static func is_legacy_chancellor_surcoat_id(garment_id: String) -> bool:
	return resolve_legacy_garment_alias(garment_id) == LEGACY_CHANCELLOR_SURCOAT_ID


static func is_legacy_empty_slot_sentinel(value: String) -> bool:
	return LEGACY_EMPTY_SENTINELS.has(value.strip_edges().to_lower())


static func is_wave8b_misfiled_hair(garment_id: String) -> bool:
	return WAVE8B_MISFILED_HAIR_IDS.has(garment_id.strip_edges())


static func map_legacy_slot(raw_slot: String, garment_id: String) -> Dictionary:
	if is_wave8b_misfiled_hair(garment_id):
		return {"hostSlot": "headwear_hat", "mountSlots": ["hair"], "layer": 1}
	match raw_slot.strip_edges().to_lower():
		"torso", "chest", "upper", "upper_outfit", "outer_top", "armor":
			return {"hostSlot": "upper_outfit", "mountSlots": ["outer_top"], "layer": 2}
		"under_top", "shirt":
			return {"hostSlot": "upper_outfit", "mountSlots": ["under_top"], "layer": 1}
		"armor_chest", "cuirass":
			return {"hostSlot": "upper_outfit", "mountSlots": ["armor_chest"], "layer": 3}
		"cloak", "cape", "back", "cloak_backpiece":
			return {"hostSlot": "cloak_backpiece", "mountSlots": ["cape"], "layer": 4}
		"shawl", "mantle":
			return {"hostSlot": "cloak_backpiece", "mountSlots": ["shawl"], "layer": 3}
		"bracer", "bracers", "vambrace":
			return {"hostSlot": "gloves", "mountSlots": ["bracer.L", "bracer.R"], "layer": 3}
		"glove", "gloves", "gauntlet", "gauntlets":
			return {"hostSlot": "gloves", "mountSlots": ["glove.L", "glove.R"], "layer": 2}
		"lower", "legs", "pants", "trousers", "lower_outfit", "outer_bottom":
			return {"hostSlot": "lower_outfit", "mountSlots": ["outer_bottom"], "layer": 2}
		"skirt", "kilt":
			return {"hostSlot": "lower_outfit", "mountSlots": ["skirt"], "layer": 2}
		"greaves":
			return {"hostSlot": "lower_outfit", "mountSlots": ["greaves"], "layer": 3}
		"waist", "belt", "sash", "waist_ornament":
			return {"hostSlot": "waist_ornament", "mountSlots": ["belt"], "layer": 3}
		"apron":
			return {"hostSlot": "waist_ornament", "mountSlots": ["apron"], "layer": 3}
		"head", "hat", "headwear", "headwear_hat":
			return {"hostSlot": "headwear_hat", "mountSlots": ["hat"], "layer": 2}
		"helmet", "helm":
			return {"hostSlot": "headwear_hat", "mountSlots": ["helmet"], "layer": 3}
		"crown":
			return {"hostSlot": "headwear_hat", "mountSlots": ["crown"], "layer": 2}
		"hair":
			return {"hostSlot": "hair", "mountSlots": ["hair"], "layer": 1}
		"face", "mask", "face_accessory":
			return {"hostSlot": "face_accessory", "mountSlots": ["mask"], "layer": 2}
		"eyes", "glasses", "goggles":
			return {"hostSlot": "face_accessory", "mountSlots": ["eyes"], "layer": 2}
		"feet", "boots", "shoes", "footwear", "footwear_shoes":
			return {"hostSlot": "footwear_shoes", "mountSlots": ["foot.L", "foot.R"], "layer": 2}
		_:
			return {}


static func infer_slot_from_garment_id(garment_id: String) -> Dictionary:
	var lower: String = garment_id.strip_edges().to_lower()
	if is_wave8b_misfiled_hair(garment_id) or lower.contains("_hair_"):
		return {"hostSlot": "headwear_hat", "mountSlots": ["hair"], "layer": 1}
	if lower.contains("cloak") or lower.contains("cape") or lower.contains("mantle"):
		return {"hostSlot": "cloak_backpiece", "mountSlots": ["cape"], "layer": 4}
	if lower.contains("bracer") or lower.contains("vambrace") or lower.contains("wrist_wrap"):
		return {"hostSlot": "gloves", "mountSlots": ["bracer.L", "bracer.R"], "layer": 3}
	if lower.contains("glove") or lower.contains("gauntlet"):
		return {"hostSlot": "gloves", "mountSlots": ["glove.L", "glove.R"], "layer": 2}
	if lower.contains("boot") or lower.contains("shoe") or lower.contains("sandal"):
		return {"hostSlot": "footwear_shoes", "mountSlots": ["foot.L", "foot.R"], "layer": 2}
	if lower.contains("belt") or lower.contains("sash") or lower.contains("waist"):
		return {"hostSlot": "waist_ornament", "mountSlots": ["belt"], "layer": 3}
	if lower.contains("helmet") or lower.contains("helm"):
		return {"hostSlot": "headwear_hat", "mountSlots": ["helmet"], "layer": 3}
	if lower.contains("hat") or lower.contains("cap") or lower.contains("beret"):
		return {"hostSlot": "headwear_hat", "mountSlots": ["hat"], "layer": 2}
	if lower.contains("trouser") or lower.contains("pant") or lower.contains("breeche") or lower.contains("lower_"):
		return {"hostSlot": "lower_outfit", "mountSlots": ["outer_bottom"], "layer": 2}
	if lower.contains("coat") or lower.contains("tunic") or lower.contains("surcoat") or lower.contains("vest") or lower.contains("robe") or lower.contains("doublet") or lower.contains("upper_"):
		return {"hostSlot": "upper_outfit", "mountSlots": ["outer_top"], "layer": 2}
	return {}


static func _normalize_legacy_role(raw_role: String) -> String:
	match raw_role.strip_edges().to_lower():
		"blacksmith", "smith", "mill_overseer", "forge_smith", "artisan", "blacksmith_apprentice":
			return "smith"
		"harbor", "dockhand", "dockworker", "harbor_dockworker", "sailor", "mariner", "fisherman":
			return "harbor"
		"merchant", "harbor_merchant", "market_merchant", "guild_master", "guild_clerk", "clerk", "trader", "innkeeper":
			return "merchant"
		"guard", "city_guard", "town_guard", "watch", "soldier", "warden":
			return "guard"
		"scholar", "scribe", "mage", "archivist":
			return "scholar"
		"alchemist", "apothecary":
			return "alchemist"
		"scout":
			return "scout"
		"falconer":
			return "falconer"
		"ranger":
			return "ranger"
		"chancellor":
			return "chancellor"
		_:
			return "civilian"


static func _infer_culture_from_race_and_role(race_id: String, role: String) -> String:
	if role == "chancellor":
		return "morningstar"
	match race_id:
		"c2_rc_race_steppe_nomad_human":
			return "steppe_nomad"
		"c2_rc_race_copperanvil_shield_dwarf", "c2_rc_race_deepforge_gold_dwarf":
			return "copperanvil" if role == "smith" else "freeport"
		"c2_rc_race_wood_elf":
			return "emerald_bough" if role == "ranger" else "freeport"
		"c2_rc_race_ironthorn_half_orc", "c2_rc_race_frostspine_goliath":
			return "ironthorn" if role == "guard" else "freeport"
		"c2_rc_race_sporelight_myconid_kin":
			return "mistfen" if role == "alchemist" else "freeport"
		_:
			return "freeport"


func _resolve_culture_and_role(raw_culture: String, raw_role: String, race_id: String) -> Dictionary:
	_ensure_cultural_wardrobes_loaded()
	var norm_role: String = _normalize_legacy_role(raw_role)
	var clean_culture: String = raw_culture.strip_edges().to_lower()
	var inferred_culture: String = clean_culture if not clean_culture.is_empty() else _infer_culture_from_race_and_role(race_id, norm_role)

	for p: Dictionary in _cultural_pools:
		if str(p.get("cultureId", "")) == inferred_culture and str(p.get("role", "")) == norm_role:
			return {"culture_id": inferred_culture, "role": norm_role, "pool": p}
	for p: Dictionary in _cultural_pools:
		if str(p.get("cultureId", "")) == "freeport" and str(p.get("role", "")) == norm_role:
			return {"culture_id": "freeport", "role": norm_role, "pool": p}
	for p: Dictionary in _cultural_pools:
		if str(p.get("cultureId", "")) == inferred_culture or str(p.get("factionId", "")) == inferred_culture:
			return {"culture_id": str(p.get("cultureId", "freeport")), "role": str(p.get("role", "civilian")), "pool": p}
	return {"culture_id": inferred_culture if not inferred_culture.is_empty() else "freeport", "role": norm_role, "pool": {}}


func _select_deterministic_cultural_outfit(
	world_seed: String,
	stable_id: String,
	generator_version: int,
	culture_id: String,
	role: String,
	pool: Dictionary,
	forced_outfit_id: String = ""
) -> Dictionary:
	_ensure_cultural_wardrobes_loaded()
	if not forced_outfit_id.is_empty() and _cultural_outfits_by_id.has(forced_outfit_id):
		return (_cultural_outfits_by_id[forced_outfit_id] as Dictionary).duplicate(true)

	var candidates: Array[Dictionary] = []
	var pool_outfits: Variant = pool.get("outfits", [])
	if pool_outfits is Array and not (pool_outfits as Array).is_empty():
		for entry_v: Variant in pool_outfits as Array:
			if entry_v is Dictionary:
				var oid: String = str((entry_v as Dictionary).get("id", ""))
				if _cultural_outfits_by_id.has(oid):
					candidates.append({
						"outfit": _cultural_outfits_by_id[oid],
						"weight": maxi(1, int((entry_v as Dictionary).get("weight", 1))),
					})

	if candidates.is_empty():
		var fb_key: String = "%s:%s" % [culture_id, role]
		var fb_list: Array = FALLBACK_CULTURAL_OUTFITS.get(fb_key, FALLBACK_CULTURAL_OUTFITS["freeport:civilian"]) as Array
		for fb_o: Variant in fb_list:
			if fb_o is Dictionary:
				candidates.append({"outfit": fb_o, "weight": 1})

	var total_weight: int = 0
	for c: Dictionary in candidates:
		total_weight += int(c["weight"])
	var pick_slot: int = _hash_pick_index("outfit:%s:%s:%d:%s:%s" % [world_seed, stable_id, generator_version, culture_id, role], maxi(1, total_weight))
	var accum: int = 0
	for c: Dictionary in candidates:
		accum += int(c["weight"])
		if pick_slot < accum:
			return (c["outfit"] as Dictionary).duplicate(true)
	return (candidates[0]["outfit"] as Dictionary).duplicate(true)


# =============================================================================
# Committed State Accessors
# =============================================================================

func get_slot_id() -> String:
	return _slot_id


func get_world_seed() -> String:
	return _world_seed


func get_catalog_version() -> String:
	return _catalog_version


func get_committed_character_digest() -> String:
	return _committed_character_digest


func get_committed_snapshot_digest() -> String:
	return _committed_snapshot_digest


func get_actor_count() -> int:
	return _committed_records.size()


func get_actor_ids() -> PackedStringArray:
	var keys: Array = _committed_records.keys()
	keys.sort_custom(func(a: Variant, b: Variant) -> bool: return str(a) < str(b))
	var out: PackedStringArray = PackedStringArray()
	for k: Variant in keys:
		out.append(str(k))
	return out


func get_npc_ids() -> PackedStringArray:
	var out: PackedStringArray = PackedStringArray()
	for aid: String in get_actor_ids():
		var rec: Dictionary = _committed_records[aid] as Dictionary
		if not bool(rec.get("isPlayer", false)):
			out.append(aid)
	return out


func has_actor(stable_id: String) -> bool:
	return _committed_records.has(stable_id)


func get_committed_record(stable_id: String) -> Dictionary:
	if not _committed_records.has(stable_id):
		return {}
	return (_committed_records[stable_id] as Dictionary).duplicate(true)


func get_all_committed_records() -> Dictionary:
	return _committed_records.duplicate(true)


func get_player_progress() -> Dictionary:
	return _player_progress.duplicate(true)


func get_last_migration_summary() -> Dictionary:
	return _last_migration_summary.duplicate(true)


func has_applied_command(actor_id: String, cmd_id: String) -> bool:
	if not _committed_records.has(actor_id):
		return false
	var rec: Dictionary = _committed_records[actor_id] as Dictionary
	var ids_v: Variant = rec.get("appliedCmdIds", [])
	if ids_v is Array:
		return (ids_v as Array).has(cmd_id)
	return false


func get_command_receipt(actor_id: String, cmd_id: String) -> Dictionary:
	if not _committed_records.has(actor_id):
		return {}
	var rec: Dictionary = _committed_records[actor_id] as Dictionary
	var receipts: Dictionary = rec.get("commandReceipts", {}) as Dictionary
	if receipts.has(cmd_id) and receipts[cmd_id] is Dictionary:
		return (receipts[cmd_id] as Dictionary).duplicate(true)
	return {}


func upsert_committed_record(record: Dictionary) -> Dictionary:
	var check: Dictionary = validate_character_record(record)
	if not bool(check.get("ok", false)):
		return check
	var canonical_rec: Dictionary = canonicalize_json(record) as Dictionary
	var sid: String = str(canonical_rec["stableId"])
	_committed_records[sid] = canonical_rec
	_recompute_committed_digests()
	return {
		"ok": true,
		"stable_id": sid,
		"character_digest_sha256": _committed_character_digest,
	}


func record_command_receipt(actor_id: String, receipt: Dictionary) -> Dictionary:
	if not _committed_records.has(actor_id):
		return {"ok": false, "code": "unknown_actor", "error": "Unknown actor '%s'" % actor_id}
	var cmd_id: String = str(receipt.get("cmdId", receipt.get("cmd_id", ""))).strip_edges()
	if not is_valid_slug(cmd_id):
		return {"ok": false, "code": "invalid_cmd_id", "error": "Invalid command id '%s'" % cmd_id}
	var rec: Dictionary = (_committed_records[actor_id] as Dictionary).duplicate(true)
	var applied: Array = []
	if rec.has("appliedCmdIds") and rec["appliedCmdIds"] is Array:
		applied = (rec["appliedCmdIds"] as Array).duplicate()
	if not applied.has(cmd_id):
		applied.append(cmd_id)
		applied.sort_custom(func(a: Variant, b: Variant) -> bool: return str(a) < str(b))
	rec["appliedCmdIds"] = applied
	var receipts: Dictionary = (rec.get("commandReceipts", {}) as Dictionary).duplicate(true)
	receipts[cmd_id] = canonicalize_json(receipt)
	rec["commandReceipts"] = receipts
	_committed_records[actor_id] = canonicalize_json(rec) as Dictionary
	_recompute_committed_digests()
	return {"ok": true, "actor_id": actor_id, "cmd_id": cmd_id, "character_digest_sha256": _committed_character_digest}


func clear_state(slot_id: String = "default", world_seed: String = "cinder_crown_default_seed") -> void:
	_slot_id = slot_id
	_world_seed = world_seed
	_committed_records.clear()
	_player_progress.clear()
	_npc_outfits.clear()
	_last_migration_summary.clear()
	_recompute_committed_digests()


func _recompute_committed_digests() -> void:
	var core: Dictionary = {
		"schemaVersion": CHARACTER_SCHEMA_VERSION,
		"slotId": _slot_id,
		"worldSeed": _world_seed,
		"catalogVersion": _catalog_version,
		"records": _committed_records,
	}
	_committed_character_digest = compute_canonical_digest(core)
	var envelope_body: Dictionary = {
		"character_schema_version": CHARACTER_SCHEMA_VERSION,
		"schemaVersion": CHARACTER_SCHEMA_VERSION,
		"slot_id": _slot_id,
		"world_seed": _world_seed,
		"catalog_version": _catalog_version,
		"records": _committed_records,
		"player_progress": _player_progress,
		"character_digest_sha256": _committed_character_digest,
	}
	if not _npc_outfits.is_empty():
		envelope_body["npc_outfits"] = _npc_outfits
	_committed_snapshot_digest = compute_canonical_digest(envelope_body)


# =============================================================================
# Fail-Closed Contract & Snapshot Validators
# =============================================================================

func validate_appearance_recipe(recipe: Dictionary) -> Dictionary:
	if recipe.is_empty():
		return {"ok": false, "code": "malformed_appearance_recipe", "error": "AppearanceRecipeV2 is empty"}
	var sv: int = int(recipe.get("schemaVersion", -1))
	if sv > CHARACTER_SCHEMA_VERSION:
		return {
			"ok": false,
			"code": "unsupported_future_schema_version",
			"error": "AppearanceRecipeV2 schemaVersion %d > %d" % [sv, CHARACTER_SCHEMA_VERSION],
		}
	if sv != CHARACTER_SCHEMA_VERSION:
		return {
			"ok": false,
			"code": "unsupported_schema_version",
			"error": "AppearanceRecipeV2 schemaVersion %d != %d" % [sv, CHARACTER_SCHEMA_VERSION],
		}
	if str(recipe.get("rigVersion", "")) != CANONICAL_RIG_VERSION_V2:
		return {
			"ok": false,
			"code": "unsupported_rig_version",
			"error": "Expected rigVersion '%s', got '%s'" % [CANONICAL_RIG_VERSION_V2, str(recipe.get("rigVersion", ""))],
		}

	for slug_key: String in ["actorId", "raceId", "facePresetId", "hairstyleId", "eyebrowId"]:
		var val_s: String = str(recipe.get(slug_key, ""))
		if not is_valid_slug(val_s):
			return {
				"ok": false,
				"code": "invalid_slug",
				"error": "Invalid slug at recipe.%s: '%s'" % [slug_key, val_s],
			}

	for hex_key: String in ["skinToneHex", "hairColorHex", "eyeIrisHex", "eyebrowColorHex"]:
		var hex_s: String = str(recipe.get(hex_key, ""))
		if not is_valid_hex_color(hex_s):
			return {
				"ok": false,
				"code": "invalid_hex_color",
				"error": "Invalid hex color at recipe.%s: '%s'" % [hex_key, hex_s],
			}

	var pupil: String = str(recipe.get("eyePupilStyle", ""))
	if not VALID_EYE_PUPIL_STYLES.has(pupil):
		return {
			"ok": false,
			"code": "invalid_pupil_style",
			"error": "Invalid eyePupilStyle '%s'" % pupil,
		}

	if recipe.has("faceStyle") and recipe["faceStyle"] != null:
		var face_style: String = str(recipe["faceStyle"]).strip_edges().to_lower()
		if not VALID_FACE_STYLES.has(face_style) and not LEGACY_MIGRATABLE_FACE_STYLES.has(face_style):
			return {
				"ok": false,
				"code": "invalid_face_style",
				"error": "Invalid faceStyle '%s'" % face_style,
			}

	if recipe.has("sex") and recipe["sex"] != null:
		var sex_s: String = str(recipe["sex"]).strip_edges().to_lower()
		if not VALID_SEXES.has(sex_s):
			return {
				"ok": false,
				"code": "invalid_sex",
				"error": "Invalid sex '%s'" % sex_s,
			}
	if recipe.has("ageCohort") and recipe["ageCohort"] != null:
		var ac_s: String = str(recipe["ageCohort"]).strip_edges().to_lower()
		if not VALID_AGE_COHORTS.has(ac_s):
			return {
				"ok": false,
				"code": "invalid_age_cohort",
				"error": "Invalid ageCohort '%s'" % ac_s,
			}
	if recipe.has("lipColorHex") and recipe["lipColorHex"] != null and not str(recipe["lipColorHex"]).strip_edges().is_empty():
		var lip_hex: String = str(recipe["lipColorHex"])
		if not is_valid_hex_color(lip_hex):
			return {
				"ok": false,
				"code": "invalid_hex_color",
				"error": "Invalid hex color at recipe.lipColorHex: '%s'" % lip_hex,
			}
	if recipe.has("expressionId") and recipe["expressionId"] != null:
		var ex_s: String = str(recipe["expressionId"]).strip_edges().to_lower()
		if not ex_s.is_empty() and not VALID_V7_EXPRESSIONS.has(ex_s):
			return {
				"ok": false,
				"code": "invalid_expression",
				"error": "Invalid expressionId '%s'" % ex_s,
			}

	if recipe.has("eyeShapeId") and recipe["eyeShapeId"] != null:
		var eye_shape: String = str(recipe["eyeShapeId"])
		if not VALID_EYE_SHAPE_IDS.has(eye_shape) and not CosmeticsV7.OPTION3_EYE_SHAPES.has(eye_shape):
			return {
				"ok": false,
				"code": "invalid_eye_shape",
				"error": "Invalid eyeShapeId '%s'" % eye_shape,
			}
	if recipe.has("noseStyleId") and recipe["noseStyleId"] != null:
		var nose_style: String = str(recipe["noseStyleId"])
		if not VALID_NOSE_STYLE_IDS.has(nose_style) and not CosmeticsV7.OPTION3_NOSES.has(nose_style):
			return {
				"ok": false,
				"code": "invalid_nose_style",
				"error": "Invalid noseStyleId '%s'" % nose_style,
			}
	if recipe.has("mouthStyleId") and recipe["mouthStyleId"] != null:
		var mouth_style: String = str(recipe["mouthStyleId"])
		if not VALID_MOUTH_STYLE_IDS.has(mouth_style) and not CosmeticsV7.OPTION3_MOUTHS.has(mouth_style):
			return {
				"ok": false,
				"code": "invalid_mouth_style",
				"error": "Invalid mouthStyleId '%s'" % mouth_style,
			}
	if recipe.has("faceAccessoryId") and recipe["faceAccessoryId"] != null:
		var face_acc: String = str(recipe["faceAccessoryId"])
		if not VALID_FACE_ACCESSORY_IDS.has(face_acc):
			return {
				"ok": false,
				"code": "invalid_face_accessory",
				"error": "Invalid faceAccessoryId '%s'" % face_acc,
			}

	var bp_v: Variant = recipe.get("bodyProfile", null)
	if not (bp_v is Dictionary):
		return {"ok": false, "code": "malformed_body_profile", "error": "Missing bodyProfile dictionary"}
	var bp: Dictionary = bp_v as Dictionary
	if not is_valid_slug(str(bp.get("profileId", ""))):
		return {"ok": false, "code": "invalid_slug", "error": "Invalid bodyProfile.profileId"}
	if not VALID_BODY_ARCHETYPES.has(str(bp.get("archetype", ""))):
		return {"ok": false, "code": "invalid_body_archetype", "error": "Invalid bodyProfile.archetype"}
	var hp: int = int(bp.get("heightPermille", 0))
	if hp < HEIGHT_PERMILLE_MIN or hp > HEIGHT_PERMILLE_MAX:
		return {"ok": false, "code": "out_of_range", "error": "heightPermille %d out of range" % hp}
	for morph_key: String in ["shoulderPermille", "waistPermille", "musclePermille"]:
		var mv: int = int(bp.get(morph_key, 0))
		if mv < BODY_MORPH_PERMILLE_MIN or mv > BODY_MORPH_PERMILLE_MAX:
			return {"ok": false, "code": "out_of_range", "error": "%s %d out of range" % [morph_key, mv]}
	var hip: Variant = bp.get("hipPermille")
	if hip != null and (
		not (hip is int or hip is float) or hip != int(hip)
		or hip < BODY_MORPH_PERMILLE_MIN or hip > BODY_MORPH_PERMILLE_MAX
	):
		return {"ok": false, "code": "out_of_range", "error": "Invalid hipPermille"}
	for field: String in ["originId", "voiceId"]:
		if recipe.has(field):
			var values: Dictionary = AppearanceDraftController.ORIGINS if field == "originId" else AppearanceDraftController.VOICES
			if not values.has(recipe[field]):
				return {"ok": false, "code": "invalid_character_background", "error": "%s is unknown" % field}
	var hcm: int = int(recipe.get("heightCm", 0))
	if hcm < HEIGHT_CM_MIN or hcm > HEIGHT_CM_MAX:
		return {"ok": false, "code": "out_of_range", "error": "heightCm %d out of range" % hcm}
	if int(recipe.get("generatorVersion", 0)) < 1:
		return {"ok": false, "code": "invalid_generator_version", "error": "generatorVersion must be >= 1"}
	if int(recipe.get("revision", -1)) < 0:
		return {"ok": false, "code": "invalid_revision", "error": "recipe.revision must be >= 0"}

	return {"ok": true}


static func normalize_8axis_recipe_fields(recipe: Dictionary) -> Dictionary:
	return normalize_v7_recipe(recipe)


## Auto-migrates any legacy or partial AppearanceRecipe cleanly into the single
## canonical V7 Option-3 schema (`teardown_v7_option3` / `v7_option3`), preserving
## sex, ageCohort, all 12+ Option-3 facial channels, and demographic beard gating.
static func normalize_v7_recipe(recipe: Dictionary) -> Dictionary:
	var out: Dictionary = recipe.duplicate(true)
	out["styleId"] = CANONICAL_STYLE_ID
	out["v7StyleVersion"] = V7_STYLE_VERSION
	out["faceStyle"] = DEFAULT_FACE_STYLE

	var raw_sex: String = str(out.get("sex", "male")).strip_edges().to_lower()
	out["sex"] = raw_sex if VALID_SEXES.has(raw_sex) else "male"
	var raw_cohort: String = str(out.get("ageCohort", out.get("age_cohort", "adult"))).strip_edges().to_lower()
	out["ageCohort"] = raw_cohort if VALID_AGE_COHORTS.has(raw_cohort) else "adult"
	out.erase("age_cohort")

	var race_id: String = str(out.get("raceId", ""))
	var is_dwarf: bool = race_id.contains("dwarf")
	var beard_allowed: bool = out["ageCohort"] != "child" and (out["sex"] == "male" or is_dwarf)
	if not beard_allowed:
		out["beardId"] = null

	var spec: Dictionary = CosmeticsV7.resolve_option3_spec(out)
	var opt3_beard: String = str(spec.get("beard", "none")) if beard_allowed else "none"
	var hpal: Dictionary = CosmeticsV7.find_option3_hair_color(str(spec.get("hair_hex", "#663c26")))
	var ipal: Dictionary = CosmeticsV7.find_option3_iris_color(str(spec.get("iris_hex", "#3882c6")))
	var lpal: Dictionary = CosmeticsV7.find_option3_lip_color(str(spec.get("lip_hex", "#c9886a")))
	var opt3: Dictionary = {
		"faceShapeId": str(spec.get("face_shape", "oval_balanced")),
		"hairstyleId": str(spec.get("hairstyle", "tousled_bangs")),
		"beardId": opt3_beard,
		"hairColorId": str(hpal.get("id", "chestnut_warm")),
		"hairColorHex": str(spec.get("hair_hex", "#663c26")),
		"eyebrowId": str(spec.get("eyebrow", "soft_straight")),
		"eyeShapeId": str(spec.get("eye_shape", "standard_almond_4x2")),
		"irisColorId": str(ipal.get("id", "sapphire_blue")),
		"eyeIrisHex": str(spec.get("iris_hex", "#3882c6")),
		"noseStyleId": str(spec.get("nose", "straight_classic")),
		"mouthStyleId": str(spec.get("mouth", "natural_thin")),
		"lipColorId": str(lpal.get("id", "natural_warm")),
		"lipColorHex": str(spec.get("lip_hex", "#c9886a")),
		"expressionId": str(spec.get("expression", "neutral")),
		"blinkStage": clampi(int(spec.get("blink_stage", 0)), 0, 3),
		"pointedEars": bool(spec.get("pointed_ears", false)),
	}
	out["option3Presets"] = opt3
	out["lipColorHex"] = str(opt3["lipColorHex"])
	out["expressionId"] = str(opt3["expressionId"])
	out["blinkStage"] = int(opt3["blinkStage"])

	var es_v: Variant = out.get("eyeShapeId", null)
	out["eyeShapeId"] = str(opt3["eyeShapeId"]) if (es_v == null or str(es_v).strip_edges().is_empty()) else str(es_v).strip_edges()
	var ns_v: Variant = out.get("noseStyleId", null)
	out["noseStyleId"] = str(opt3["noseStyleId"]) if (ns_v == null or str(ns_v).strip_edges().is_empty()) else str(ns_v).strip_edges()
	var ms_v: Variant = out.get("mouthStyleId", null)
	out["mouthStyleId"] = str(opt3["mouthStyleId"]) if (ms_v == null or str(ms_v).strip_edges().is_empty()) else str(ms_v).strip_edges()
	var fa_v: Variant = out.get("faceAccessoryId", null)
	if fa_v == null or str(fa_v).strip_edges().is_empty() or str(fa_v).strip_edges().to_lower() == "none":
		out["faceAccessoryId"] = null
	else:
		out["faceAccessoryId"] = str(fa_v).strip_edges()
	return out


static func validate_npc_outfit_snapshot(raw: Variant, expected_world_seed: int = 0) -> Dictionary:
	if not (raw is Dictionary):
		return {"ok": false, "code": "malformed_npc_outfits", "error": "NPC outfit snapshot must be a Dictionary"}
	var data: Dictionary = raw
	if data.is_empty():
		return {"ok": true}
	var seed_text: String = str(data.get("world_seed", ""))
	if not seed_text.is_valid_int() or seed_text.to_int() <= 0:
		return {"ok": false, "code": "invalid_npc_outfit_seed", "error": "NPC outfit world seed must be positive"}
	var seed: int = expected_world_seed if expected_world_seed > 0 else seed_text.to_int()
	if not NpcOutfit.new().restore(data, seed):
		return {"ok": false, "code": "malformed_npc_outfits", "error": "NPC outfit assignments are invalid for this world"}
	return {"ok": true}


func validate_character_record(record: Dictionary, expected_key: String = "") -> Dictionary:
	if record.is_empty():
		return {"ok": false, "code": "malformed_character_record", "error": "CharacterRecord is empty"}
	var stable_id: String = str(record.get("stableId", ""))
	if not is_valid_slug(stable_id):
		return {"ok": false, "code": "invalid_stable_id", "error": "Invalid stableId '%s'" % stable_id}
	if not expected_key.is_empty() and expected_key != stable_id:
		return {
			"ok": false,
			"code": "stable_id_mismatch",
			"error": "Record map key '%s' != stableId '%s'" % [expected_key, stable_id],
		}

	var recipe_v: Variant = record.get("appearanceRecipe", null)
	if not (recipe_v is Dictionary):
		return {"ok": false, "code": "malformed_character_record", "error": "Missing appearanceRecipe for '%s'" % stable_id}
	var recipe: Dictionary = recipe_v as Dictionary
	var recipe_chk: Dictionary = validate_appearance_recipe(recipe)
	if not bool(recipe_chk.get("ok", false)):
		return recipe_chk
	if str(recipe.get("actorId", "")) != stable_id:
		return {
			"ok": false,
			"code": "stable_id_mismatch",
			"error": "stableId '%s' != appearanceRecipe.actorId '%s'" % [stable_id, str(recipe.get("actorId", ""))],
		}

	var app_rev: int = int(record.get("appearanceRevision", -1))
	if app_rev != int(recipe.get("revision", -2)):
		return {
			"ok": false,
			"code": "revision_inconsistency",
			"error": "appearanceRevision %d != recipe.revision %d for '%s'" % [app_rev, int(recipe.get("revision", -2)), stable_id],
		}

	var loadout_state_v: Variant = record.get("loadoutState", null)
	if not (loadout_state_v is Dictionary):
		return {"ok": false, "code": "malformed_loadout_state", "error": "Missing loadoutState for '%s'" % stable_id}
	var loadout_state: Dictionary = loadout_state_v as Dictionary
	var loadout_v: Variant = loadout_state.get("loadout", null)
	if not (loadout_v is Dictionary):
		return {"ok": false, "code": "malformed_loadout_state", "error": "Missing loadoutState.loadout for '%s'" % stable_id}
	var loadout: Dictionary = loadout_v as Dictionary
	var lsv: int = int(loadout.get("schemaVersion", -1))
	if lsv > CHARACTER_SCHEMA_VERSION:
		return {
			"ok": false,
			"code": "unsupported_future_schema_version",
			"error": "loadout.schemaVersion %d > %d" % [lsv, CHARACTER_SCHEMA_VERSION],
		}
	if lsv != CHARACTER_SCHEMA_VERSION:
		return {
			"ok": false,
			"code": "unsupported_schema_version",
			"error": "loadout.schemaVersion %d != %d" % [lsv, CHARACTER_SCHEMA_VERSION],
		}
	if str(loadout.get("actorId", "")) != stable_id:
		return {
			"ok": false,
			"code": "actor_id_mismatch",
			"error": "loadout.actorId '%s' != stableId '%s'" % [str(loadout.get("actorId", "")), stable_id],
		}
	var loadout_rev: int = int(record.get("loadoutRevision", -1))
	if loadout_rev != int(loadout.get("revision", -2)):
		return {
			"ok": false,
			"code": "revision_inconsistency",
			"error": "loadoutRevision %d != loadout.revision %d for '%s'" % [loadout_rev, int(loadout.get("revision", -2)), stable_id],
		}

	# Hair coexistence invariant: headwear must never overwrite recipe.hairstyleId
	var hair_state_v: Variant = loadout.get("hairState", null)
	if not (hair_state_v is Dictionary):
		return {"ok": false, "code": "malformed_loadout_state", "error": "Missing loadout.hairState for '%s'" % stable_id}
	if str((hair_state_v as Dictionary).get("activeHairstyleId", "")) != str(recipe.get("hairstyleId", "")):
		return {
			"ok": false,
			"code": "hairstyle_mutation_violation",
			"error": "loadout.hairState.activeHairstyleId diverged from recipe.hairstyleId for '%s'" % stable_id,
		}

	# Protected bodyMask zones (HEAD, NECK, HAND_L, HAND_R) must never be culled
	var hidden_v: Variant = loadout_state.get("hiddenBodyRegions", [])
	if hidden_v is Array:
		for reg_v: Variant in hidden_v as Array:
			var reg_s: String = str(reg_v)
			if PROTECTED_BODY_MASK_REGIONS.has(reg_s):
				return {
					"ok": false,
					"code": "protected_body_mask_violation",
					"error": "Protected body region '%s' illegally hidden for '%s'" % [reg_s, stable_id],
				}
	var rc_v: Variant = loadout_state.get("maskedZoneRefcount", {})
	if rc_v is Dictionary:
		for rk_v: Variant in (rc_v as Dictionary).keys():
			var rk: String = str(rk_v)
			if PROTECTED_BODY_MASK_REGIONS.has(rk) and int((rc_v as Dictionary)[rk_v]) > 0:
				return {
					"ok": false,
					"code": "protected_body_mask_violation",
					"error": "Protected body region '%s' has non-zero refcount for '%s'" % [rk, stable_id],
				}

	return {"ok": true, "stable_id": stable_id}


func validate_v2_snapshot(snapshot: Dictionary) -> Dictionary:
	if snapshot.is_empty():
		return {"ok": false, "code": "malformed_character_payload", "error": "Snapshot payload is empty"}

	var schema_ver: int = _extract_character_schema_version(snapshot)
	if schema_ver > CHARACTER_SCHEMA_VERSION:
		return {
			"ok": false,
			"code": "unsupported_future_schema_version",
			"error": "Cannot load future character_schema_version %d (supported: %d)" % [schema_ver, CHARACTER_SCHEMA_VERSION],
			"found_version": schema_ver,
			"supported_version": CHARACTER_SCHEMA_VERSION,
		}
	if schema_ver != CHARACTER_SCHEMA_VERSION:
		return {
			"ok": false,
			"code": "unsupported_schema_version",
			"error": "Expected character_schema_version %d, found %d" % [CHARACTER_SCHEMA_VERSION, schema_ver],
		}

	var slot_id: String = str(snapshot.get("slot_id", snapshot.get("slotId", ""))).strip_edges()
	if not is_valid_slug(slot_id):
		return {"ok": false, "code": "invalid_slot_id", "error": "Invalid slot_id '%s'" % slot_id}

	var records_v: Variant = snapshot.get("records", null)
	if not (records_v is Dictionary):
		return {"ok": false, "code": "malformed_character_payload", "error": "Missing records dictionary"}
	var records: Dictionary = records_v as Dictionary

	var world_seed: String = str(snapshot.get("world_seed", snapshot.get("worldSeed", ""))).strip_edges()
	var catalog_ver: String = str(snapshot.get("catalog_version", snapshot.get("catalogVersion", DEFAULT_CATALOG_VERSION))).strip_edges()

	# 1. Verify inner character store SHA-256 digest
	var expected_char_digest: String = str(snapshot.get("character_digest_sha256", "")).strip_edges()
	if expected_char_digest.is_empty():
		return {"ok": false, "code": "missing_digest", "error": "Missing character_digest_sha256"}
	var core_obj: Dictionary = {
		"schemaVersion": CHARACTER_SCHEMA_VERSION,
		"slotId": slot_id,
		"worldSeed": world_seed,
		"catalogVersion": catalog_ver,
		"records": records,
	}
	var actual_char_digest: String = compute_canonical_digest(core_obj)
	if actual_char_digest != expected_char_digest:
		return {
			"ok": false,
			"code": "digest_mismatch",
			"error": "character_digest_sha256 mismatch (expected=%s actual=%s)" % [expected_char_digest, actual_char_digest],
			"expected_digest": expected_char_digest,
			"actual_digest": actual_char_digest,
		}

	# 2. Verify outer snapshot SHA-256 seal
	var expected_snap_digest: String = str(snapshot.get("snapshot_digest_sha256", "")).strip_edges()
	if expected_snap_digest.is_empty():
		return {"ok": false, "code": "missing_digest", "error": "Missing snapshot_digest_sha256"}
	var body_without_seal: Dictionary = snapshot.duplicate(true)
	body_without_seal.erase("snapshot_digest_sha256")
	var actual_snap_digest: String = compute_canonical_digest(body_without_seal)
	if actual_snap_digest != expected_snap_digest:
		return {
			"ok": false,
			"code": "digest_mismatch",
			"error": "snapshot_digest_sha256 mismatch (expected=%s actual=%s)" % [expected_snap_digest, actual_snap_digest],
			"expected_digest": expected_snap_digest,
			"actual_digest": actual_snap_digest,
		}

	if snapshot.has("npc_outfits"):
		var outfits_check: Dictionary = validate_npc_outfit_snapshot(snapshot["npc_outfits"])
		if not bool(outfits_check.get("ok", false)):
			return outfits_check

	# 3. Validate every CharacterRecord fail-closed
	var seen_ids: Dictionary = {}
	for key_v: Variant in records.keys():
		var key_s: String = str(key_v)
		var rec_v: Variant = records[key_v]
		if not (rec_v is Dictionary):
			return {"ok": false, "code": "malformed_character_record", "error": "Record '%s' is not a Dictionary" % key_s}
		var rec_check: Dictionary = validate_character_record(rec_v as Dictionary, key_s)
		if not bool(rec_check.get("ok", false)):
			return rec_check
		if seen_ids.has(key_s):
			return {"ok": false, "code": "duplicate_actor_id", "error": "Duplicate actor '%s'" % key_s}
		seen_ids[key_s] = true

	# 4. Pre-validate optional Rust hub snapshot envelope JSON if present
	if snapshot.has("hub_state_snapshot") and snapshot["hub_state_snapshot"] is Dictionary:
		var hs: Dictionary = snapshot["hub_state_snapshot"] as Dictionary
		var rj: String = str(hs.get("rust_hub_json", ""))
		if not rj.is_empty():
			var parsed_hub: Variant = JSON.parse_string(rj)
			if not (parsed_hub is Dictionary):
				return {"ok": false, "code": "corrupt_rust_hub_json", "error": "rust_hub_json is not a valid JSON object"}
			var ph: Dictionary = parsed_hub as Dictionary
			var hub_sv: int = int(ph.get("schema_version", 0))
			if hub_sv > HUB_EXPECTED_SCHEMA_VERSION:
				return {
					"ok": false,
					"code": "unsupported_future_schema_version",
					"error": "rust_hub_json schema_version %d > %d" % [hub_sv, HUB_EXPECTED_SCHEMA_VERSION],
				}
			if hub_sv != HUB_EXPECTED_SCHEMA_VERSION:
				return {
					"ok": false,
					"code": "unsupported_schema_version",
					"error": "rust_hub_json schema_version %d != %d" % [hub_sv, HUB_EXPECTED_SCHEMA_VERSION],
				}

	return {
		"ok": true,
		"slot_id": slot_id,
		"world_seed": world_seed,
		"catalog_version": catalog_ver,
		"actor_count": records.size(),
		"character_digest_sha256": actual_char_digest,
		"snapshot_digest_sha256": actual_snap_digest,
	}


static func _extract_character_schema_version(payload: Dictionary) -> int:
	if payload.has("character_schema_version"):
		return int(payload["character_schema_version"])
	if payload.has("characterSchemaVersion"):
		return int(payload["characterSchemaVersion"])
	if payload.has("schemaVersion"):
		return int(payload["schemaVersion"])
	if payload.has("schema_version"):
		return int(payload["schema_version"])
	return -1


static func is_legacy_payload(payload: Dictionary) -> bool:
	if payload.is_empty():
		return false
	# Explicit v2 character snapshot is NOT legacy
	if payload.has("character_schema_version") and int(payload["character_schema_version"]) == CHARACTER_SCHEMA_VERSION:
		return false
	if payload.has("characterSchemaVersion") and int(payload["characterSchemaVersion"]) == CHARACTER_SCHEMA_VERSION:
		return false
	# Future versions are NEVER treated as legacy (must fail closed!)
	var sv: int = _extract_character_schema_version(payload)
	if sv > CHARACTER_SCHEMA_VERSION:
		return false
	if payload.has("legacy_version") or payload.has("legacyVersion"):
		return true
	if payload.has("wardrobe_sync_state") or payload.has("selected_character_id") or payload.has("equipped_slots") or payload.has("equipped_item_ids"):
		return true
	if payload.has("legacy_npcs") or payload.has("npcs") or payload.has("npc_id"):
		return true
	if sv >= 0 and sv < CHARACTER_SCHEMA_VERSION:
		return true
	return false


static func compute_legacy_payload_digest(payload: Dictionary) -> String:
	var stripped: Dictionary = payload.duplicate(true)
	stripped.erase("source_digest_sha256")
	stripped.erase("payload_sha256")
	stripped.erase("saved_at_unix")
	return compute_canonical_digest(stripped)


# =============================================================================
# Legacy v0.1-v0.5 -> v2 Lossless Deterministic Migration
# =============================================================================

func migrate_legacy_payload(legacy_payload: Dictionary, target_slot_id: String = "") -> Dictionary:
	_ensure_cultural_wardrobes_loaded()
	if legacy_payload.is_empty():
		return {"ok": false, "code": "malformed_legacy_payload", "error": "Legacy payload is empty"}

	# 1. Fail-closed future version guard (never downgrade > 2)
	var sv: int = _extract_character_schema_version(legacy_payload)
	if sv > CHARACTER_SCHEMA_VERSION:
		return {
			"ok": false,
			"code": "unsupported_future_schema_version",
			"error": "Legacy migration cannot downgrade schema version %d to v%d" % [sv, CHARACTER_SCHEMA_VERSION],
		}

	var legacy_ver: String = str(legacy_payload.get("legacy_version", legacy_payload.get("legacyVersion", "0.5"))).strip_edges()
	if legacy_ver.is_empty():
		legacy_ver = "0.5"
	if _is_future_legacy_version_tag(legacy_ver):
		return {
			"ok": false,
			"code": "unsupported_future_schema_version",
			"error": "Unsupported future legacy_version tag '%s'" % legacy_ver,
		}

	# 2. Verify historical digest BEFORE migrating when supplied (Astra §19.2)
	var computed_source_digest: String = compute_legacy_payload_digest(legacy_payload)
	var expected_src_digest: String = str(
		legacy_payload.get("source_digest_sha256", legacy_payload.get("payload_sha256", ""))
	).strip_edges()
	if not expected_src_digest.is_empty() and expected_src_digest != computed_source_digest:
		return {
			"ok": false,
			"code": "legacy_digest_mismatch",
			"error": "Legacy source digest mismatch (expected=%s actual=%s)" % [expected_src_digest, computed_source_digest],
			"expected_digest": expected_src_digest,
			"actual_digest": computed_source_digest,
		}

	# 3. Resolve slot_id and deterministic world_seed
	var raw_slot: String = target_slot_id.strip_edges()
	if raw_slot.is_empty():
		raw_slot = str(legacy_payload.get("slot_id", legacy_payload.get("slotId", "migrated_slot"))).strip_edges()
	var slot_id: String = raw_slot if is_valid_slug(raw_slot) else _sanitize_to_slug("slot", raw_slot)

	var raw_seed: String = str(legacy_payload.get("world_seed", legacy_payload.get("worldSeed", ""))).strip_edges()
	var world_seed: String = raw_seed if not raw_seed.is_empty() else LEGACY_FALLBACK_WORLD_SEED
	var warnings: Array[String] = []
	if raw_seed.is_empty():
		warnings.append("legacy payload omitted world_seed; defaulted deterministically to '%s'" % LEGACY_FALLBACK_WORLD_SEED)

	# 4. Collect all legacy actors (single character OR full world save with player + NPCs)
	var raw_actor_entries: Array[Dictionary] = _extract_legacy_actor_entries(legacy_payload, world_seed)
	if raw_actor_entries.is_empty():
		return {
			"ok": false,
			"code": "missing_actor_identifier",
			"error": "Legacy payload contained no identifiable player or NPC character records",
		}

	# Canonicalize order by resolved stableId so migration is 100% load-order invariant & duplicate-free
	var dedup_by_id: Dictionary = {}
	var duplicate_inputs_merged: int = 0
	for entry: Dictionary in raw_actor_entries:
		var sid_res: Dictionary = _resolve_legacy_stable_id(entry)
		if not bool(sid_res.get("ok", false)):
			return sid_res
		var sid: String = str(sid_res["stable_id"])
		if dedup_by_id.has(sid):
			duplicate_inputs_merged += 1
			warnings.append("deduplicated redundant legacy entry for actor '%s'" % sid)
			var existing_e: Dictionary = dedup_by_id[sid] as Dictionary
			if entry.has("story_override") and not existing_e.has("story_override"):
				existing_e["story_override"] = (entry["story_override"] as Dictionary).duplicate(true)
			if bool(entry.get("is_named_npc", false)):
				existing_e["is_named_npc"] = true
			if bool(entry.get("preserve_story_equipment", false)):
				existing_e["preserve_story_equipment"] = true
			# Deterministically union equipped_slots & equipped_item_ids for load-order invariance
			if entry.has("equipped_slots") and entry["equipped_slots"] is Dictionary:
				var merged_slots: Dictionary = (existing_e.get("equipped_slots", {}) as Dictionary).duplicate(true)
				var inc_slots: Dictionary = entry["equipped_slots"] as Dictionary
				for sk_v: Variant in inc_slots.keys():
					var sk: String = str(sk_v)
					var sv_str: String = str(inc_slots[sk_v]).strip_edges()
					if not merged_slots.has(sk) or is_legacy_empty_slot_sentinel(str(merged_slots[sk])):
						merged_slots[sk] = sv_str
					elif str(merged_slots[sk]) > sv_str and not is_legacy_empty_slot_sentinel(sv_str):
						merged_slots[sk] = sv_str
				existing_e["equipped_slots"] = merged_slots
			if entry.has("equipped_item_ids") and entry["equipped_item_ids"] is Array:
				var merged_ids: Array = (existing_e.get("equipped_item_ids", []) as Array).duplicate()
				for item_v: Variant in entry["equipped_item_ids"] as Array:
					if not merged_ids.has(item_v):
						merged_ids.append(item_v)
				merged_ids.sort_custom(func(a: Variant, b: Variant) -> bool: return str(a) < str(b))
				existing_e["equipped_item_ids"] = merged_ids
			dedup_by_id[sid] = existing_e
		else:
			var copy_e: Dictionary = entry.duplicate(true)
			copy_e["_resolved_stable_id"] = sid
			dedup_by_id[sid] = copy_e

	var sorted_ids: Array = dedup_by_id.keys()
	sorted_ids.sort_custom(func(a: Variant, b: Variant) -> bool: return str(a) < str(b))

	var migrated_records: Dictionary = {}
	var replaced_chancellor_count: int = 0
	var preserved_named_npc_count: int = 0
	var total_missing_asset_gaps: int = 0
	var actor_outcomes: Dictionary = {}

	for sid_v: Variant in sorted_ids:
		var sid: String = str(sid_v)
		var entry_dict: Dictionary = dedup_by_id[sid] as Dictionary
		var one_res: Dictionary = _migrate_single_legacy_actor(entry_dict, sid, world_seed, legacy_ver)
		if not bool(one_res.get("ok", false)):
			return one_res
		var rec: Dictionary = one_res["record"] as Dictionary
		migrated_records[sid] = rec
		if bool(one_res.get("replaced_legacy_chancellor_default", false)):
			replaced_chancellor_count += 1
		if bool(one_res.get("preserved_story_override", false)):
			preserved_named_npc_count += 1
		var gaps: Array = one_res.get("missing_asset_gaps", []) as Array
		total_missing_asset_gaps += gaps.size()
		for w: Variant in one_res.get("warnings", []) as Array:
			warnings.append(str(w))
		actor_outcomes[sid] = {
			"normalized_race_id": str(one_res.get("normalized_race_id", "")),
			"resolved_culture_id": str(one_res.get("resolved_culture_id", "")),
			"resolved_role": str(one_res.get("resolved_role", "")),
			"replaced_legacy_chancellor_default": bool(one_res.get("replaced_legacy_chancellor_default", false)),
			"preserved_story_override": bool(one_res.get("preserved_story_override", false)),
			"missing_asset_gap_count": gaps.size(),
			"migrated_legacy_slots": one_res.get("migrated_legacy_slots", []),
		}

	# 5. Preserve player progress fields cleanly
	var progress: Dictionary = _extract_player_progress(legacy_payload)
	if migrated_records.has("player_hero"):
		var hero_rec: Dictionary = migrated_records["player_hero"] as Dictionary
		var hero_recipe: Dictionary = hero_rec["appearanceRecipe"] as Dictionary
		progress["selected_character_id"] = str(hero_recipe["raceId"])

	# 6. Build and seal canonical v2 snapshot
	for sid_norm: Variant in migrated_records.keys():
		if migrated_records[sid_norm] is Dictionary:
			var rec_norm: Dictionary = migrated_records[sid_norm] as Dictionary
			if rec_norm.has("appearanceRecipe") and rec_norm["appearanceRecipe"] is Dictionary:
				rec_norm["appearanceRecipe"] = normalize_v7_recipe(rec_norm["appearanceRecipe"] as Dictionary)
				migrated_records[sid_norm] = canonicalize_json(rec_norm)

	var snapshot: Dictionary = _build_sealed_v2_snapshot(
		slot_id,
		world_seed,
		_catalog_version,
		migrated_records,
		{},
		progress
	)
	var val_chk: Dictionary = validate_v2_snapshot(snapshot)
	if not bool(val_chk.get("ok", false)):
		return val_chk

	var npc_count: int = 0
	for k_v: Variant in migrated_records.keys():
		if not bool((migrated_records[k_v] as Dictionary).get("isPlayer", false)):
			npc_count += 1

	return {
		"ok": true,
		"character_schema_version": CHARACTER_SCHEMA_VERSION,
		"migrated_from_legacy": true,
		"source_version": legacy_ver,
		"source_digest_sha256": computed_source_digest,
		"slot_id": slot_id,
		"world_seed": world_seed,
		"actor_count": migrated_records.size(),
		"npc_count": npc_count,
		"duplicate_npc_count": 0,
		"duplicate_inputs_merged": duplicate_inputs_merged,
		"replaced_chancellor_count": replaced_chancellor_count,
		"preserved_named_npc_count": preserved_named_npc_count,
		"missing_asset_gap_count": total_missing_asset_gaps,
		"character_digest_sha256": str(snapshot["character_digest_sha256"]),
		"snapshot_digest_sha256": str(snapshot["snapshot_digest_sha256"]),
		"snapshot": snapshot,
		"actor_outcomes": actor_outcomes,
		"player_progress": progress,
		"warnings": warnings,
	}


static func _is_future_legacy_version_tag(ver_tag: String) -> bool:
	var clean: String = ver_tag.strip_edges().to_lower()
	if clean.begins_with("v"):
		clean = clean.substr(1)
	var parts: PackedStringArray = clean.split(".")
	if parts.is_empty() or not parts[0].is_valid_int():
		return false
	var major: int = parts[0].to_int()
	if major > CHARACTER_SCHEMA_VERSION:
		return true
	if major == 0 and parts.size() >= 2 and parts[1].is_valid_int():
		var minor: int = parts[1].to_int()
		if minor > 5:
			return true
	return false


func _extract_legacy_actor_entries(payload: Dictionary, world_seed: String) -> Array[Dictionary]:
	var entries: Array[Dictionary] = []

	# Batch list forms (`characters` / `legacy_characters`)
	for list_key: String in ["characters", "legacy_characters"]:
		if payload.has(list_key):
			var lv: Variant = payload[list_key]
			if lv is Array:
				for item: Variant in lv as Array:
					if item is Dictionary:
						entries.append((item as Dictionary).duplicate(true))
			elif lv is Dictionary:
				for k_v: Variant in (lv as Dictionary).keys():
					var item_v: Variant = (lv as Dictionary)[k_v]
					if item_v is Dictionary:
						var d: Dictionary = (item_v as Dictionary).duplicate(true)
						if not d.has("actor_id") and not d.has("npc_id"):
							d["actor_id"] = str(k_v)
						entries.append(d)

	# World-save player section (`selected_character_id` / `wardrobe_sync_state` / `player`)
	var has_player_world_fields: bool = (
		payload.has("selected_character_id")
		or payload.has("wardrobe_sync_state")
		or payload.has("player")
	)
	var is_single_actor: bool = (
		payload.has("actor_id")
		or payload.has("npc_id")
		or bool(payload.get("is_player", false))
	)
	if is_single_actor and not payload.has("npcs") and not payload.has("legacy_npcs") and entries.is_empty():
		entries.append(payload.duplicate(true))
		return entries

	if has_player_world_fields:
		var player_src: Dictionary = payload["player"] as Dictionary if (payload.has("player") and payload["player"] is Dictionary) else {}
		var sel_char: String = str(player_src.get("selected_character_id", payload.get("selected_character_id", "race_morningstar_human")))
		var p_race: String = str(player_src.get("race_id", player_src.get("raceId", payload.get("race_id", sel_char))))
		var player_entry: Dictionary = {
			"actor_id": str(player_src.get("actor_id", player_src.get("actorId", payload.get("actor_id", "player_hero")))),
			"is_player": true,
			"is_named_npc": false,
			"world_seed": world_seed,
			"selected_character_id": sel_char,
			"race_id": p_race,
			"culture_id": str(player_src.get("culture_id", payload.get("culture_id", ""))),
			"role": str(player_src.get("role", payload.get("role", "scout" if sel_char.contains("steppe") else "civilian"))),
			"preserve_story_equipment": bool(player_src.get("preserve_story_equipment", payload.get("preserve_story_equipment", false))),
		}
		if payload.has("wardrobe_sync_state") and payload["wardrobe_sync_state"] is Dictionary:
			player_entry["wardrobe_sync_state"] = (payload["wardrobe_sync_state"] as Dictionary).duplicate(true)
		elif player_src.has("wardrobe_sync_state") and player_src["wardrobe_sync_state"] is Dictionary:
			player_entry["wardrobe_sync_state"] = (player_src["wardrobe_sync_state"] as Dictionary).duplicate(true)
		if payload.has("equipped_slots") and payload["equipped_slots"] is Dictionary:
			player_entry["equipped_slots"] = (payload["equipped_slots"] as Dictionary).duplicate(true)
		elif player_src.has("equipped_slots") and player_src["equipped_slots"] is Dictionary:
			player_entry["equipped_slots"] = (player_src["equipped_slots"] as Dictionary).duplicate(true)
		if payload.has("equipped_item_ids") and payload["equipped_item_ids"] is Array:
			player_entry["equipped_item_ids"] = (payload["equipped_item_ids"] as Array).duplicate(true)
		elif player_src.has("equipped_item_ids") and player_src["equipped_item_ids"] is Array:
			player_entry["equipped_item_ids"] = (player_src["equipped_item_ids"] as Array).duplicate(true)
		if payload.has("story_override") and payload["story_override"] is Dictionary:
			player_entry["story_override"] = (payload["story_override"] as Dictionary).duplicate(true)
		for carry_k: String in [
			"sex", "ageCohort", "age_cohort", "appearance_recipe", "appearanceRecipe",
			"facePresetId", "face_preset_id", "hairstyleId", "hairstyle_id", "eyebrowId", "eyebrow_id",
			"beardId", "beard_id", "eyeShapeId", "eye_shape_id", "noseStyleId", "nose_style_id",
			"mouthStyleId", "mouth_style_id", "lipColorHex", "lip_color_hex", "skinToneHex", "skin_tone_hex",
			"hairColorHex", "hair_color_hex", "eyeIrisHex", "eye_iris_hex", "faceStyle", "face_style",
			"expressionId", "blinkStage", "option3Presets", "option3_presets", "wardrobe",
		]:
			if player_src.has(carry_k):
				player_entry[carry_k] = canonicalize_json(player_src[carry_k])
			elif payload.has(carry_k):
				player_entry[carry_k] = canonicalize_json(payload[carry_k])
		entries.append(player_entry)

	# World-save NPC lists (`npcs` / `legacy_npcs`)
	for npc_key: String in ["npcs", "legacy_npcs"]:
		if payload.has(npc_key):
			var nv: Variant = payload[npc_key]
			if nv is Array:
				for item: Variant in nv as Array:
					if item is Dictionary:
						entries.append((item as Dictionary).duplicate(true))
			elif nv is Dictionary:
				for nid_v: Variant in (nv as Dictionary).keys():
					var item_v: Variant = (nv as Dictionary)[nid_v]
					if item_v is Dictionary:
						var nd: Dictionary = (item_v as Dictionary).duplicate(true)
						if not nd.has("npc_id") and not nd.has("actor_id"):
							nd["npc_id"] = str(nid_v)
						entries.append(nd)

	return entries


static func _resolve_legacy_stable_id(entry: Dictionary) -> Dictionary:
	var raw: String = str(entry.get("actor_id", entry.get("npc_id", entry.get("id", "")))).strip_edges()
	if raw.is_empty():
		if bool(entry.get("is_player", false)):
			return {"ok": true, "stable_id": "player_hero"}
		return {
			"ok": false,
			"code": "missing_actor_identifier",
			"error": "Legacy character entry has neither actor_id, npc_id, nor is_player=true",
		}
	if is_valid_slug(raw):
		return {"ok": true, "stable_id": raw}
	return {"ok": true, "stable_id": _sanitize_to_slug("actor", raw)}


func _migrate_single_legacy_actor(
	entry: Dictionary,
	stable_id: String,
	world_seed: String,
	legacy_ver: String
) -> Dictionary:
	var warnings: Array[String] = []
	var missing_asset_gaps: Array[Dictionary] = []
	var migrated_legacy_slots: Array[String] = []

	var story_ovr: Dictionary = {}
	if entry.has("story_override") and entry["story_override"] is Dictionary:
		story_ovr = (entry["story_override"] as Dictionary).duplicate(true)
	var preserved_story_override: bool = not story_ovr.is_empty()

	# 1. Normalize race ID (honoring named NPC story override race pin)
	var raw_race: String = ""
	if story_ovr.has("race_id") and not str(story_ovr["race_id"]).strip_edges().is_empty():
		raw_race = str(story_ovr["race_id"])
	elif story_ovr.has("raceId") and not str(story_ovr["raceId"]).strip_edges().is_empty():
		raw_race = str(story_ovr["raceId"])
	elif not str(entry.get("race_id", "")).strip_edges().is_empty():
		raw_race = str(entry["race_id"])
	elif not str(entry.get("selected_character_id", "")).strip_edges().is_empty():
		raw_race = str(entry["selected_character_id"])
	elif not str(entry.get("entry_id", "")).strip_edges().is_empty():
		raw_race = str(entry["entry_id"])

	var race_norm: Dictionary = normalize_legacy_race_id(raw_race)
	var normalized_race_id: String = str(race_norm["race_id"])
	if not raw_race.strip_edges().is_empty() and not bool(race_norm["recognized"]):
		missing_asset_gaps.append({
			"slot": "race_id",
			"originalId": raw_race,
			"reason": "unrecognized_legacy_race_fallback_applied",
		})
		warnings.append("unrecognized legacy race '%s' preserved in gap log and mapped to '%s'" % [raw_race, normalized_race_id])

	# 2. Resolve culture + role
	var raw_culture: String = str(entry.get("culture_id", entry.get("cultureId", ""))).strip_edges()
	var raw_role: String = str(entry.get("role", "")).strip_edges()
	var cr: Dictionary = _resolve_culture_and_role(raw_culture, raw_role, normalized_race_id)
	var resolved_culture_id: String = str(cr["culture_id"])
	var resolved_role: String = str(cr["role"])
	var pool: Dictionary = cr.get("pool", {}) as Dictionary
	var gen_ver: int = maxi(1, int(entry.get("generator_version", entry.get("generatorVersion", DEFAULT_GENERATOR_VERSION))))

	# 3. Deterministically construct canonical V7 Option-3 AppearanceRecipe
	var merged_ovr: Dictionary = story_ovr.duplicate(true)
	var legacy_app_raw: Variant = entry.get("appearance_recipe", entry.get("appearanceRecipe", {}))
	if legacy_app_raw is Dictionary:
		for lk: Variant in (legacy_app_raw as Dictionary).keys():
			if not merged_ovr.has(lk):
				merged_ovr[lk] = (legacy_app_raw as Dictionary)[lk]
	for top_k: String in [
		"sex", "ageCohort", "age_cohort", "facePresetId", "face_preset_id", "hairstyleId", "hairstyle_id",
		"eyebrowId", "eyebrow_id", "beardId", "beard_id", "eyeShapeId", "eye_shape_id",
		"noseStyleId", "nose_style_id", "mouthStyleId", "mouth_style_id", "lipColorHex", "lip_color_hex",
		"skinToneHex", "skin_tone_hex", "hairColorHex", "hair_color_hex", "eyeIrisHex", "eye_iris_hex",
		"faceStyle", "face_style", "expressionId", "blinkStage", "option3Presets", "option3_presets",
	]:
		if entry.has(top_k) and not merged_ovr.has(top_k):
			merged_ovr[top_k] = entry[top_k]

	var recipe: Dictionary = _build_deterministic_recipe(
		world_seed,
		stable_id,
		normalized_race_id,
		gen_ver,
		merged_ovr
	)

	# 4. Select deterministic culture-matched baseline outfit (honoring story forced_outfit_id)
	var forced_outfit_id: String = str(story_ovr.get("forced_outfit_id", story_ovr.get("forcedOutfitId", ""))).strip_edges()
	var baseline_outfit: Dictionary = _select_deterministic_cultural_outfit(
		world_seed,
		stable_id,
		gen_ver,
		resolved_culture_id,
		resolved_role,
		pool,
		forced_outfit_id
	)
	var loadout: Dictionary = _build_loadout_from_outfit(stable_id, recipe, baseline_outfit)

	# 5. Overlay explicit legacy equipped slots while replacing uncontextualized chancellor surcoat defaults
	var is_player: bool = bool(entry.get("is_player", stable_id == "player_hero"))
	var is_named_npc: bool = bool(entry.get("is_named_npc", false))
	var preserve_story_equipment: bool = bool(entry.get("preserve_story_equipment", false))
	var allow_chancellor_surcoat: bool = (
		preserve_story_equipment
		or (is_named_npc and preserved_story_override)
		or (resolved_culture_id == "morningstar" and resolved_role == "chancellor")
	)

	var legacy_items: Array[Dictionary] = _collect_legacy_equipped_entries(entry)
	var replaced_chancellor: bool = false

	for item_entry: Dictionary in legacy_items:
		var raw_slot: String = str(item_entry.get("slot", ""))
		var raw_item: String = str(item_entry.get("item", "")).strip_edges()
		if is_legacy_empty_slot_sentinel(raw_item):
			continue

		var resolved_garment: String = resolve_legacy_garment_alias(raw_item)
		if is_legacy_chancellor_surcoat_id(resolved_garment) and not allow_chancellor_surcoat:
			replaced_chancellor = true
			warnings.append(
				"replaced uncontextualized legacy chancellor surcoat '%s' with authentic '%s/%s' outfit '%s'"
				% [raw_item, resolved_culture_id, resolved_role, str(baseline_outfit.get("id", "cultural_default"))]
			)
			continue

		# Preserve named NPC forced outfit if a plot override locked it unless preserve_story_equipment is set
		if not forced_outfit_id.is_empty() and not preserve_story_equipment:
			continue

		if contains_forbidden_text_hygiene(resolved_garment) or not is_valid_slug(resolved_garment):
			missing_asset_gaps.append({
				"slot": raw_slot if not raw_slot.is_empty() else "flat_item_list",
				"originalId": raw_item,
				"reason": "invalid_slug_preserved_as_recoverable_gap",
			})
			warnings.append("preserved non-slug legacy garment '%s' in missingAssetGaps" % raw_item)
			continue

		var is_known: bool = _known_wardrobe_garment_ids.has(resolved_garment)
		if not is_known:
			missing_asset_gaps.append({
				"slot": raw_slot if not raw_slot.is_empty() else "flat_item_list",
				"originalId": raw_item,
				"reason": "garment_not_in_active_catalog",
			})
			warnings.append("missing catalog garment '%s' preserved as recoverable gap without silent deletion" % raw_item)

		var mapping: Dictionary = map_legacy_slot(raw_slot, resolved_garment) if not raw_slot.is_empty() else infer_slot_from_garment_id(resolved_garment)
		if not mapping.is_empty():
			var host_slot: String = str(mapping["hostSlot"])
			var mount_slots: Array = mapping["mountSlots"] as Array
			var layer_num: int = int(mapping["layer"])
			_evict_conflicting_slots(loadout, layer_num, mount_slots)
			var inst_id: String = _make_safe_instance_id(stable_id, resolved_garment)
			var item_ref: Dictionary = {
				"itemInstanceId": inst_id,
				"garmentId": resolved_garment,
				"hostSlot": host_slot,
				"mountSlots": mount_slots.duplicate(),
				"layer": layer_num,
				"dyeChannels": {},
				"hiddenByOverride": false,
			}
			var layer_key: String = "L%d" % layer_num
			var worn_layers: Dictionary = loadout["wornLayers"] as Dictionary
			var bucket: Dictionary = worn_layers[layer_key] as Dictionary
			for ms_v: Variant in mount_slots:
				bucket[str(ms_v)] = item_ref.duplicate(true)
			(loadout["inventorySlots"] as Dictionary)[host_slot] = inst_id
			_update_hair_coexistence_state(loadout, recipe)
			migrated_legacy_slots.append("%s->%s:%s" % [raw_slot if not raw_slot.is_empty() else "flat", host_slot, resolved_garment])
		elif is_known:
			missing_asset_gaps.append({
				"slot": raw_slot if not raw_slot.is_empty() else "unknown",
				"originalId": raw_item,
				"reason": "unmapped_legacy_slot_preserved",
			})

	var loadout_state: Dictionary = {
		"loadout": loadout,
		"maskedZoneRefcount": {},
		"hiddenBodyRegions": [],
		"itemCoverageMasks": {},
		"itemHeadwearInteractions": {},
		"itemShellOffsetsM": {},
		"itemGloveStyles": {},
	}

	var record: Dictionary = {
		"stableId": stable_id,
		"appearanceRecipe": recipe,
		"loadoutState": loadout_state,
		"appearanceRevision": int(recipe["revision"]),
		"loadoutRevision": int(loadout["revision"]),
		"generatorVersion": gen_ver,
		"appliedCmdIds": [],
		"commandReceipts": {},
		"isPlayer": is_player,
		"isNamedNpc": is_named_npc,
		"cultureId": resolved_culture_id,
		"role": resolved_role,
		"missingAssetGaps": missing_asset_gaps,
	}
	var district_s: String = str(entry.get("district_id", entry.get("district", ""))).strip_edges()
	if not district_s.is_empty():
		record["districtId"] = district_s
	if preserved_story_override:
		record["storyOverride"] = canonicalize_json(story_ovr)

	var rec_check: Dictionary = validate_character_record(record, stable_id)
	if not bool(rec_check.get("ok", false)):
		return rec_check

	return {
		"ok": true,
		"record": canonicalize_json(record),
		"source_version": legacy_ver,
		"normalized_race_id": normalized_race_id,
		"resolved_culture_id": resolved_culture_id,
		"resolved_role": resolved_role,
		"replaced_legacy_chancellor_default": replaced_chancellor,
		"preserved_story_override": preserved_story_override,
		"migrated_legacy_slots": migrated_legacy_slots,
		"missing_asset_gaps": missing_asset_gaps,
		"warnings": warnings,
	}


func _build_deterministic_recipe(
	world_seed: String,
	stable_id: String,
	race_id: String,
	gen_ver: int,
	story_ovr: Dictionary
) -> Dictionary:
	var base_key: String = "%s:%s:%d" % [world_seed, stable_id, gen_ver]
	var archetype: String = "standard"
	var height_permille: int = 1000
	var height_cm: int = 176
	if race_id.contains("halfling") or race_id.contains("gnome"):
		archetype = "petite"
		height_permille = 880
		height_cm = 112
	elif race_id.contains("dwarf"):
		archetype = "stout"
		height_permille = 920
		height_cm = 136
	elif race_id.contains("goliath") or race_id.contains("half_orc") or race_id.contains("dragonborn"):
		archetype = "stout"
		height_permille = 1120
		height_cm = 204
	elif race_id.contains("elf"):
		archetype = "standard"
		height_permille = 1040
		height_cm = 182

	var hairstyle_id: String = str(story_ovr.get("hairstyle_id", story_ovr.get("hairstyleId", ""))).strip_edges()
	if hairstyle_id.is_empty() or not is_valid_slug(hairstyle_id):
		hairstyle_id = DEFAULT_HAIRSTYLES[_hash_pick_index("hair:" + base_key, DEFAULT_HAIRSTYLES.size())]

	var face_idx: int = 1 + _hash_pick_index("face:" + base_key, 6)
	var face_preset_id: String = str(story_ovr.get("face_preset_id", story_ovr.get("facePresetId", "face_human_0%d" % face_idx)))
	if not is_valid_slug(face_preset_id):
		face_preset_id = "face_human_01"

	var skin_hex: String = str(story_ovr.get("skin_tone_hex", story_ovr.get("skinToneHex", "")))
	if not is_valid_hex_color(skin_hex):
		skin_hex = DEFAULT_SKIN_TONES[_hash_pick_index("skin:" + base_key, DEFAULT_SKIN_TONES.size())]

	var hair_hex: String = str(story_ovr.get("hair_color_hex", story_ovr.get("hairColorHex", "")))
	if not is_valid_hex_color(hair_hex):
		hair_hex = DEFAULT_HAIR_COLORS[_hash_pick_index("hairc:" + base_key, DEFAULT_HAIR_COLORS.size())]

	var iris_hex: String = str(story_ovr.get("eye_iris_hex", story_ovr.get("eyeIrisHex", "")))
	if not is_valid_hex_color(iris_hex):
		iris_hex = DEFAULT_IRIS_COLORS[_hash_pick_index("iris:" + base_key, DEFAULT_IRIS_COLORS.size())]

	var rig_profile: String = "humanoid_standard"
	if race_id == "c2_rc_race_steppe_nomad_human":
		rig_profile = "steppe_standard"
	elif race_id.contains("dwarf"):
		rig_profile = "dwarf_shield"
	elif race_id.contains("halfling"):
		rig_profile = "halfling_rivervale"

	var face_style_id: String = DEFAULT_FACE_STYLE
	var eye_shape_id: String = str(story_ovr.get("eye_shape_id", story_ovr.get("eyeShapeId", DEFAULT_EYE_SHAPE_ID))).strip_edges()
	if not VALID_EYE_SHAPE_IDS.has(eye_shape_id) and not CosmeticsV7.OPTION3_EYE_SHAPES.has(eye_shape_id):
		eye_shape_id = DEFAULT_EYE_SHAPE_ID
	var nose_style_id: String = str(story_ovr.get("nose_style_id", story_ovr.get("noseStyleId", DEFAULT_NOSE_STYLE_ID))).strip_edges()
	if not VALID_NOSE_STYLE_IDS.has(nose_style_id) and not CosmeticsV7.OPTION3_NOSES.has(nose_style_id):
		nose_style_id = DEFAULT_NOSE_STYLE_ID
	var mouth_style_id: String = str(story_ovr.get("mouth_style_id", story_ovr.get("mouthStyleId", DEFAULT_MOUTH_STYLE_ID))).strip_edges()
	if not VALID_MOUTH_STYLE_IDS.has(mouth_style_id) and not CosmeticsV7.OPTION3_MOUTHS.has(mouth_style_id):
		mouth_style_id = DEFAULT_MOUTH_STYLE_ID
	var face_acc_raw: Variant = story_ovr.get("face_accessory_id", story_ovr.get("faceAccessoryId", null))
	var face_acc_val: Variant = null
	if face_acc_raw != null:
		var fa_str: String = str(face_acc_raw).strip_edges()
		if VALID_FACE_ACCESSORY_IDS.has(fa_str):
			face_acc_val = fa_str
	var sex_val: String = str(story_ovr.get("sex", "male")).strip_edges().to_lower()
	if not VALID_SEXES.has(sex_val):
		sex_val = "male"
	var cohort_val: String = str(story_ovr.get("ageCohort", story_ovr.get("age_cohort", "adult"))).strip_edges().to_lower()
	if not VALID_AGE_COHORTS.has(cohort_val):
		cohort_val = "adult"
	var beard_raw: Variant = story_ovr.get("beard_id", story_ovr.get("beardId", null))
	var beard_val: Variant = null
	if beard_raw != null and not str(beard_raw).strip_edges().is_empty() and str(beard_raw).strip_edges().to_lower() != "none":
		beard_val = str(beard_raw).strip_edges()
	var eyebrow_id: String = str(story_ovr.get("eyebrow_id", story_ovr.get("eyebrowId", "brow_natural_01"))).strip_edges()
	if not is_valid_slug(eyebrow_id):
		eyebrow_id = "brow_natural_01"

	var rec_out: Dictionary = {
		"schemaVersion": CHARACTER_SCHEMA_VERSION,
		"styleId": CANONICAL_STYLE_ID,
		"v7StyleVersion": V7_STYLE_VERSION,
		"actorId": stable_id,
		"raceId": race_id,
		"sex": sex_val,
		"ageCohort": cohort_val,
		"rigVersion": CANONICAL_RIG_VERSION_V2,
		"rigProfileId": rig_profile,
		"bodyProfile": {
			"profileId": rig_profile,
			"archetype": archetype,
			"heightPermille": height_permille,
			"shoulderPermille": 1000,
			"waistPermille": 1000,
			"musclePermille": 1000,
		},
		"heightScale": snapped(float(height_permille) / 1000.0, 0.001),
		"heightCm": height_cm,
		"facePresetId": face_preset_id,
		"faceStyle": face_style_id,
		"eyeShapeId": eye_shape_id,
		"noseStyleId": nose_style_id,
		"mouthStyleId": mouth_style_id,
		"hairstyleId": hairstyle_id,
		"eyebrowId": eyebrow_id,
		"beardId": beard_val,
		"earHornAttachmentId": null,
		"faceAccessoryId": face_acc_val,
		"skinToneHex": skin_hex,
		"hairColorHex": hair_hex,
		"eyeIrisHex": iris_hex,
		"eyePupilStyle": "round",
		"eyebrowColorHex": hair_hex,
		"tattooScarId": null,
		"culturalWardrobeSeed": _hash_u53("wardrobe:" + base_key),
		"generatorVersion": gen_ver,
		"revision": 1,
	}
	var legacy_opt3: Variant = story_ovr.get("option3Presets", story_ovr.get("option3_presets", null))
	if legacy_opt3 is Dictionary:
		rec_out["option3Presets"] = (legacy_opt3 as Dictionary).duplicate(true)
	if story_ovr.has("lipColorHex") or story_ovr.has("lip_color_hex"):
		var lh: String = str(story_ovr.get("lipColorHex", story_ovr.get("lip_color_hex", "")))
		if is_valid_hex_color(lh):
			rec_out["lipColorHex"] = lh
	if story_ovr.has("expressionId"):
		rec_out["expressionId"] = str(story_ovr.get("expressionId", "neutral"))
	if story_ovr.has("blinkStage"):
		rec_out["blinkStage"] = int(story_ovr.get("blinkStage", 0))
	return normalize_v7_recipe(rec_out)


func _build_loadout_from_outfit(stable_id: String, recipe: Dictionary, outfit: Dictionary) -> Dictionary:
	var inventory_slots: Dictionary = {
		"upper_outfit": null,
		"lower_outfit": null,
		"cloak_backpiece": null,
		"headwear_hat": null,
		"waist_ornament": null,
		"face_accessory": null,
		"footwear_shoes": null,
		"gloves": null,
		"hair": null,
	}
	var worn_layers: Dictionary = {
		"L1": {},
		"L2": {},
		"L3": {},
		"L4": {},
	}
	var loadout: Dictionary = {
		"schemaVersion": CHARACTER_SCHEMA_VERSION,
		"actorId": stable_id,
		"revision": 0,
		"inventorySlots": inventory_slots,
		"wornLayers": worn_layers,
		"hairState": {
			"activeHairstyleId": str(recipe.get("hairstyleId", "c6_rc_hair_wavy_short")),
			"renderVariant": "hair.default",
			"hiddenRegions": [],
			"activeHeadwearItemId": null,
		},
	}

	var pieces_v: Variant = outfit.get("pieces", [])
	if pieces_v is Array:
		for piece_v: Variant in pieces_v as Array:
			if not (piece_v is Dictionary):
				continue
			var piece: Dictionary = piece_v as Dictionary
			if bool(piece.get("optional", false)):
				continue
			var gid: String = str(piece.get("garmentId", "")).strip_edges()
			if gid.is_empty() or not is_valid_slug(gid):
				continue
			var host_slot: String = str(piece.get("hostSlot", "upper_outfit"))
			var mount_slots: Array = piece.get("mountSlots", ["outer_top"]) as Array
			var layer_num: int = clampi(int(piece.get("layer", 2)), 1, 4)
			var inst_id: String = _make_safe_instance_id(stable_id, gid)
			var item_ref: Dictionary = {
				"itemInstanceId": inst_id,
				"garmentId": gid,
				"hostSlot": host_slot,
				"mountSlots": mount_slots.duplicate(),
				"layer": layer_num,
				"dyeChannels": {},
				"hiddenByOverride": false,
			}
			var bucket: Dictionary = worn_layers["L%d" % layer_num] as Dictionary
			for ms_v: Variant in mount_slots:
				bucket[str(ms_v)] = item_ref.duplicate(true)
			inventory_slots[host_slot] = inst_id

	_update_hair_coexistence_state(loadout, recipe)
	return loadout


static func _evict_conflicting_slots(loadout: Dictionary, target_layer: int, target_mounts: Array) -> void:
	var target_groups: Dictionary = {}
	for ms_v: Variant in target_mounts:
		var ms: String = str(ms_v)
		target_groups[str(MOUNT_EXCLUSIVE_GROUPS.get(ms, ms))] = true

	var doomed_instances: Dictionary = {}
	var worn_layers: Dictionary = loadout.get("wornLayers", {}) as Dictionary
	for l_idx: int in [1, 2, 3, 4]:
		var l_key: String = "L%d" % l_idx
		var bucket: Dictionary = worn_layers.get(l_key, {}) as Dictionary
		for slot_v: Variant in bucket.keys():
			var slot_s: String = str(slot_v)
			var item_d: Dictionary = bucket[slot_v] as Dictionary
			var same_slot: bool = (l_idx == target_layer and target_mounts.has(slot_s))
			var same_group: bool = target_groups.has(str(MOUNT_EXCLUSIVE_GROUPS.get(slot_s, slot_s)))
			if same_slot or same_group:
				doomed_instances[str(item_d.get("itemInstanceId", ""))] = true

	if doomed_instances.is_empty():
		return
	for l_idx: int in [1, 2, 3, 4]:
		var l_key: String = "L%d" % l_idx
		var bucket: Dictionary = worn_layers.get(l_key, {}) as Dictionary
		var to_erase: Array[String] = []
		for slot_v: Variant in bucket.keys():
			var item_d: Dictionary = bucket[slot_v] as Dictionary
			if doomed_instances.has(str(item_d.get("itemInstanceId", ""))):
				to_erase.append(str(slot_v))
		for s: String in to_erase:
			bucket.erase(s)


static func _update_hair_coexistence_state(loadout: Dictionary, recipe: Dictionary) -> void:
	var worn_layers: Dictionary = loadout.get("wornLayers", {}) as Dictionary
	var headwear_item: Variant = null
	var best_tier: String = "OPEN_CROWN"
	var best_prio: int = int(FitterV7.V7_HAIR_TIER_PRIORITY["OPEN_CROWN"])
	var render_variant: String = "hair.default"
	var hidden_regions: Array = []

	for l_key: String in ["L4", "L3", "L2", "L1"]:
		var bucket: Dictionary = worn_layers.get(l_key, {}) as Dictionary
		for slot_name: String in ["helmet", "hat", "crown"]:
			if not bucket.has(slot_name):
				continue
			var item_d: Dictionary = bucket[slot_name] as Dictionary
			var gid: String = str(item_d.get("garmentId", item_d.get("itemInstanceId", "")))
			var tier: String = FitterV7.classify_v7_hair_coexistence_tier(gid, {"mount_slots": [slot_name], "host_slot": "headwear_hat"})
			if slot_name == "helmet" and tier != "FULL_HELM":
				tier = "FULL_HELM"
			var prio: int = int(FitterV7.V7_HAIR_TIER_PRIORITY.get(tier, 0))
			if prio > best_prio or (prio == best_prio and headwear_item == null):
				best_prio = prio
				best_tier = tier
				headwear_item = str(item_d.get("itemInstanceId", gid))
				render_variant = str(FitterV7.V7_HAIR_VARIANT_BY_TIER.get(tier, "hair.default"))
				if tier == "FULL_HELM" or tier == "HOOD_COWL":
					hidden_regions = ["scalp_crown", "scalp_sides"]
				elif tier == "BRIMMED_HAT":
					hidden_regions = ["scalp_crown"]
				else:
					hidden_regions = []

	loadout["hairState"] = {
		"activeHairstyleId": str(recipe.get("hairstyleId", "c6_rc_hair_wavy_short")),
		"hairCoexistenceTier": best_tier,
		"renderVariant": render_variant,
		"hiddenRegions": hidden_regions,
		"activeHeadwearItemId": headwear_item,
	}


static func _collect_legacy_equipped_entries(entry: Dictionary) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var seen_slots: Dictionary = {}

	if entry.has("wardrobe_sync_state") and entry["wardrobe_sync_state"] is Dictionary:
		var ws: Dictionary = entry["wardrobe_sync_state"] as Dictionary
		if ws.has("equipped_slots") and ws["equipped_slots"] is Dictionary:
			var ws_slots: Dictionary = ws["equipped_slots"] as Dictionary
			var keys: Array = ws_slots.keys()
			keys.sort_custom(func(a: Variant, b: Variant) -> bool: return str(a) < str(b))
			for k: Variant in keys:
				var ks: String = str(k)
				seen_slots[ks] = true
				out.append({"slot": ks, "item": str(ws_slots[k])})

	if entry.has("equipped_slots") and entry["equipped_slots"] is Dictionary:
		var eq_slots: Dictionary = entry["equipped_slots"] as Dictionary
		var keys2: Array = eq_slots.keys()
		keys2.sort_custom(func(a: Variant, b: Variant) -> bool: return str(a) < str(b))
		for k: Variant in keys2:
			var ks: String = str(k)
			if not seen_slots.has(ks):
				seen_slots[ks] = true
				out.append({"slot": ks, "item": str(eq_slots[k])})

	if entry.has("wearable_id") and not str(entry["wearable_id"]).strip_edges().is_empty():
		var wslot: String = str(entry.get("wearable_slot", "torso"))
		if not seen_slots.has(wslot):
			seen_slots[wslot] = true
			out.append({"slot": wslot, "item": str(entry["wearable_id"])})

	if entry.has("equipped_item_ids") and entry["equipped_item_ids"] is Array:
		for item_v: Variant in entry["equipped_item_ids"] as Array:
			out.append({"slot": "", "item": str(item_v)})

	return out


static func _extract_player_progress(payload: Dictionary) -> Dictionary:
	var progress: Dictionary = {}
	for key: String in [
		"world_day",
		"world_minutes",
		"weather_index",
		"sim_tick",
		"cmd_seq",
		"quests",
		"inventory",
		"player",
		"weapon_bonus_pct",
		"hydro_mill",
		"in_dungeon",
		"dungeon_floor",
		"world_seed_id",
		"selected_character_id",
	]:
		if payload.has(key):
			progress[key] = canonicalize_json(payload[key])
	return progress


# =============================================================================
# Hub Bridge: Export & Fail-Closed Atomic Import
# =============================================================================

func _build_sealed_v2_snapshot(
	slot_id: String,
	world_seed: String,
	catalog_version: String,
	records: Dictionary,
	hub_state_snapshot: Dictionary,
	player_progress: Dictionary,
	npc_outfits: Dictionary = {}
) -> Dictionary:
	var canon_records: Dictionary = canonicalize_json(records) as Dictionary
	var core_obj: Dictionary = {
		"schemaVersion": CHARACTER_SCHEMA_VERSION,
		"slotId": slot_id,
		"worldSeed": world_seed,
		"catalogVersion": catalog_version,
		"records": canon_records,
	}
	var char_digest: String = compute_canonical_digest(core_obj)

	var env: Dictionary = {
		"character_schema_version": CHARACTER_SCHEMA_VERSION,
		"schemaVersion": CHARACTER_SCHEMA_VERSION,
		"slot_id": slot_id,
		"world_seed": world_seed,
		"catalog_version": catalog_version,
		"records": canon_records,
		"player_progress": canonicalize_json(player_progress),
		"character_digest_sha256": char_digest,
	}
	if not hub_state_snapshot.is_empty():
		env["hub_state_snapshot"] = canonicalize_json(hub_state_snapshot)
	if not npc_outfits.is_empty():
		env["npc_outfits"] = canonicalize_json(npc_outfits)

	var snap_digest: String = compute_canonical_digest(env)
	env["snapshot_digest_sha256"] = snap_digest
	return canonicalize_json(env) as Dictionary


static func _extract_records_from_hub_state(hub_state: Dictionary) -> Dictionary:
	var rust_json: String = str(hub_state.get("rust_hub_json", ""))
	if rust_json.is_empty():
		return {}
	var parsed: Variant = JSON.parse_string(rust_json)
	if not (parsed is Dictionary):
		return {}
	var env: Dictionary = parsed as Dictionary
	var hub_obj: Variant = env.get("hub", null)
	if not (hub_obj is Dictionary):
		return {}
	var cm_v: Variant = (hub_obj as Dictionary).get("character_motion_v2", null)
	if not (cm_v is Dictionary):
		return {}
	var store_v: Variant = (cm_v as Dictionary).get("identity_store", null)
	if not (store_v is Dictionary):
		return {}
	var store_d: Dictionary = store_v as Dictionary
	return {
		"world_seed": str(store_d.get("worldSeed", "")),
		"catalog_version": str(store_d.get("catalogVersion", DEFAULT_CATALOG_VERSION)),
		"records": store_d.get("records", {}) if store_d.get("records", null) is Dictionary else {},
		"rust_state_digest": str(env.get("state_digest", "")),
	}


static func _capture_hub_state_dict(hub: Node) -> Dictionary:
	if hub == null or not is_instance_valid(hub):
		return {}
	if hub.has_method("save_full_hub_state"):
		var full_v: Variant = hub.call("save_full_hub_state")
		if full_v is Dictionary:
			return (full_v as Dictionary).duplicate(true)
	if hub.has_method("save_state"):
		var raw_s: String = str(hub.call("save_state"))
		if not raw_s.is_empty():
			return {"schema_version": 1, "rust_hub_json": raw_s}
	return {}


static func _restore_hub_state_dict(hub: Node, hub_state: Dictionary) -> bool:
	if hub == null or not is_instance_valid(hub) or hub_state.is_empty():
		return true
	if hub.has_method("load_full_hub_state"):
		return bool(hub.call("load_full_hub_state", hub_state))
	var rj: String = str(hub_state.get("rust_hub_json", ""))
	if not rj.is_empty() and hub.has_method("load_state"):
		return bool(hub.call("load_state", rj))
	return false


static func _get_hub_rust_digest(hub: Node) -> String:
	if hub == null or not is_instance_valid(hub):
		return ""
	if hub.has_method("get_rust_hub_node"):
		var rn: Variant = hub.call("get_rust_hub_node")
		if rn is Node and is_instance_valid(rn) and (rn as Node).has_method("get_state_digest"):
			return str((rn as Node).call("get_state_digest"))
	if hub.has_method("get_state_digest"):
		return str(hub.call("get_state_digest"))
	return ""


func export_character_snapshot(
	hub: Node = null,
	slot_id: String = "",
	extra_progress: Dictionary = {},
	npc_outfits: Dictionary = {}
) -> Dictionary:
	var eff_slot: String = slot_id.strip_edges() if not slot_id.strip_edges().is_empty() else _slot_id
	if not is_valid_slug(eff_slot):
		return {"ok": false, "code": "invalid_slot_id", "error": "Invalid slot_id '%s'" % eff_slot}

	var merged_records: Dictionary = _committed_records.duplicate(true)
	var eff_seed: String = _world_seed
	var eff_catalog: String = _catalog_version
	var hub_state: Dictionary = _capture_hub_state_dict(hub)
	var rust_digest: String = _get_hub_rust_digest(hub)

	if not hub_state.is_empty():
		var extracted: Dictionary = _extract_records_from_hub_state(hub_state)
		if not extracted.is_empty():
			if not str(extracted.get("world_seed", "")).is_empty():
				eff_seed = str(extracted["world_seed"])
			if not str(extracted.get("catalog_version", "")).is_empty():
				eff_catalog = str(extracted["catalog_version"])
			if rust_digest.is_empty():
				rust_digest = str(extracted.get("rust_state_digest", ""))
			var rust_records: Dictionary = extracted.get("records", {}) as Dictionary
			# Authoritative Rust records take precedence & deduplicate strictly by stableId
			for sid_v: Variant in rust_records.keys():
				var sid: String = str(sid_v)
				var rrec: Dictionary = canonicalize_json(rust_records[sid_v]) as Dictionary
				if merged_records.has(sid) and merged_records[sid] is Dictionary:
					var prior: Dictionary = merged_records[sid] as Dictionary
					if bool(prior.get("isPlayer", false)) or sid.begins_with("player_"):
						rrec["isPlayer"] = true
					if bool(prior.get("isNamedNpc", false)):
						rrec["isNamedNpc"] = true
					for meta_k: String in ["cultureId", "role", "districtId", "storyOverride"]:
						if prior.has(meta_k) and not rrec.has(meta_k):
							rrec[meta_k] = canonicalize_json(prior[meta_k])
					_preserve_studio_fields(rrec, prior)
					if prior.has("missingAssetGaps") and prior["missingAssetGaps"] is Array and not (prior["missingAssetGaps"] as Array).is_empty():
						if not rrec.has("missingAssetGaps") or (rrec["missingAssetGaps"] as Array).is_empty():
							rrec["missingAssetGaps"] = canonicalize_json(prior["missingAssetGaps"])
				elif sid.begins_with("player_"):
					rrec["isPlayer"] = true
				merged_records[sid] = canonicalize_json(rrec)

	var merged_progress: Dictionary = _player_progress.duplicate(true)
	for pk: Variant in extra_progress.keys():
		merged_progress[str(pk)] = canonicalize_json(extra_progress[pk])

	for sid_norm: Variant in merged_records.keys():
		if merged_records[sid_norm] is Dictionary:
			var rec_norm: Dictionary = merged_records[sid_norm] as Dictionary
			if rec_norm.has("appearanceRecipe") and rec_norm["appearanceRecipe"] is Dictionary:
				rec_norm["appearanceRecipe"] = normalize_v7_recipe(rec_norm["appearanceRecipe"] as Dictionary)
				merged_records[sid_norm] = canonicalize_json(rec_norm)

	var snapshot: Dictionary = _build_sealed_v2_snapshot(
		eff_slot,
		eff_seed,
		eff_catalog,
		merged_records,
		hub_state,
		merged_progress,
		npc_outfits if not npc_outfits.is_empty() else _npc_outfits
	)
	var val_chk: Dictionary = validate_v2_snapshot(snapshot)
	if not bool(val_chk.get("ok", false)):
		return val_chk

	var npc_count: int = 0
	for k_v: Variant in merged_records.keys():
		if not bool((merged_records[k_v] as Dictionary).get("isPlayer", false)):
			npc_count += 1

	return {
		"ok": true,
		"slot_id": eff_slot,
		"character_schema_version": CHARACTER_SCHEMA_VERSION,
		"actor_count": merged_records.size(),
		"npc_count": npc_count,
		"duplicate_npc_count": 0,
		"character_digest_sha256": str(snapshot["character_digest_sha256"]),
		"snapshot_digest_sha256": str(snapshot["snapshot_digest_sha256"]),
		"rust_hub_digest": rust_digest,
		"snapshot": snapshot,
	}


static func _preserve_studio_fields(record: Dictionary, prior: Dictionary) -> void:
	var recipe: Variant = record.get("appearanceRecipe")
	var prior_recipe: Variant = prior.get("appearanceRecipe")
	if not (recipe is Dictionary and prior_recipe is Dictionary):
		return
	for field: String in [
		"originId", "voiceId", "wardrobe", "styleId", "v7StyleVersion", "faceStyle",
		"sex", "ageCohort", "option3Presets", "lipColorHex", "expressionId", "blinkStage",
	]:
		if prior_recipe.has(field) and not recipe.has(field):
			recipe[field] = canonicalize_json(prior_recipe[field])


func import_character_snapshot(raw_input: Variant, hub: Node = null, target_slot_id: String = "") -> Dictionary:
	var payload: Dictionary = {}
	if raw_input is String:
		var parsed: Variant = JSON.parse_string(raw_input as String)
		if not (parsed is Dictionary):
			return {
				"ok": false,
				"code": "corrupt_json",
				"error": "Character snapshot string is not valid JSON object",
				"state_mutated": false,
			}
		payload = parsed as Dictionary
	elif raw_input is Dictionary:
		payload = (raw_input as Dictionary).duplicate(true)
	else:
		return {
			"ok": false,
			"code": "malformed_character_payload",
			"error": "Character snapshot must be a Dictionary or JSON String",
			"state_mutated": false,
		}

	# Phase 1: ATOMIC PRE-VALIDATION (ZERO MUTATION TO LIVE STATE!)
	var sv: int = _extract_character_schema_version(payload)
	if sv > CHARACTER_SCHEMA_VERSION:
		return {
			"ok": false,
			"code": "unsupported_future_schema_version",
			"error": "Rejected future character schema version %d (max supported: %d)" % [sv, CHARACTER_SCHEMA_VERSION],
			"found_version": sv,
			"supported_version": CHARACTER_SCHEMA_VERSION,
			"state_mutated": false,
		}

	var migrated_from_legacy: bool = false
	var migration_report: Dictionary = {}
	var validated_snapshot: Dictionary = payload

	if is_legacy_payload(payload):
		migration_report = migrate_legacy_payload(payload, target_slot_id)
		if not bool(migration_report.get("ok", false)):
			var err_out: Dictionary = migration_report.duplicate(true)
			err_out["state_mutated"] = false
			return err_out
		migrated_from_legacy = true
		validated_snapshot = migration_report["snapshot"] as Dictionary
	else:
		var val_chk: Dictionary = validate_v2_snapshot(payload)
		if not bool(val_chk.get("ok", false)):
			var err_out: Dictionary = val_chk.duplicate(true)
			err_out["state_mutated"] = false
			return err_out

	# Capture full rollback state BEFORE touching hub or committed adapter records
	var pre_hub_state: Dictionary = _capture_hub_state_dict(hub)
	var pre_records: Dictionary = _committed_records.duplicate(true)
	var pre_progress: Dictionary = _player_progress.duplicate(true)
	var pre_slot: String = _slot_id
	var pre_seed: String = _world_seed
	var pre_catalog: String = _catalog_version

	# Phase 2: ATOMIC COMMIT WITH ROLLBACK GUARD
	# JSON.parse_string returns floating point numbers even for schema version
	# and permille fields. Restore exact integers before calling typed Rust APIs.
	var next_records: Dictionary = canonicalize_json(validated_snapshot.get("records", {}))
	var v7_upgraded_count: int = 0
	for nk_v: Variant in next_records.keys():
		if next_records[nk_v] is Dictionary:
			var nrec: Dictionary = next_records[nk_v] as Dictionary
			if nrec.has("appearanceRecipe") and nrec["appearanceRecipe"] is Dictionary:
				var raw_r: Dictionary = nrec["appearanceRecipe"] as Dictionary
				var was_v7: bool = str(raw_r.get("styleId", "")) == CANONICAL_STYLE_ID and str(raw_r.get("faceStyle", "")) == DEFAULT_FACE_STYLE and raw_r.has("option3Presets") and raw_r.has("sex") and raw_r.has("ageCohort")
				nrec["appearanceRecipe"] = normalize_v7_recipe(raw_r)
				if not was_v7:
					v7_upgraded_count += 1
				next_records[nk_v] = canonicalize_json(nrec)
	var hub_snap_v: Variant = validated_snapshot.get("hub_state_snapshot", null)

	if hub != null and is_instance_valid(hub):
		if hub_snap_v is Dictionary and not (hub_snap_v as Dictionary).is_empty():
			var restored: bool = _restore_hub_state_dict(hub, hub_snap_v as Dictionary)
			if not restored:
				_restore_hub_state_dict(hub, pre_hub_state)
				return {
					"ok": false,
					"code": "hub_restore_failed",
					"error": "SeedSubsystemHub rejected snapshot restore; rolled back cleanly",
					"rolled_back": true,
					"state_mutated": false,
				}
		else:
			# Sync migrated / standalone records cleanly into live hub without duplicating NPCs
			var sync_ok: bool = _sync_records_into_hub(hub, next_records)
			if not sync_ok:
				_restore_hub_state_dict(hub, pre_hub_state)
				_committed_records = pre_records
				_player_progress = pre_progress
				_slot_id = pre_slot
				_world_seed = pre_seed
				_catalog_version = pre_catalog
				_recompute_committed_digests()
				return {
					"ok": false,
					"code": "hub_sync_failed",
					"error": "Failed to project migrated records into SeedSubsystemHub; rolled back cleanly",
					"rolled_back": true,
					"state_mutated": false,
				}

	_slot_id = str(validated_snapshot.get("slot_id", "default"))
	_world_seed = str(validated_snapshot.get("world_seed", _world_seed))
	_catalog_version = str(validated_snapshot.get("catalog_version", DEFAULT_CATALOG_VERSION))
	_committed_records = canonicalize_json(next_records) as Dictionary
	_player_progress = canonicalize_json(validated_snapshot.get("player_progress", {})) as Dictionary
	_npc_outfits = canonicalize_json(validated_snapshot.get("npc_outfits", {})) as Dictionary
	_committed_character_digest = str(validated_snapshot.get("character_digest_sha256", ""))
	_committed_snapshot_digest = str(validated_snapshot.get("snapshot_digest_sha256", ""))
	_last_migration_summary = migration_report.duplicate(true) if migrated_from_legacy else {}

	var npc_count: int = 0
	for k_v: Variant in _committed_records.keys():
		if not bool((_committed_records[k_v] as Dictionary).get("isPlayer", false)):
			npc_count += 1

	return {
		"ok": true,
		"character_schema_version": CHARACTER_SCHEMA_VERSION,
		"style_id": CANONICAL_STYLE_ID,
		"canonical_v7": true,
		"v7_upgraded_count": v7_upgraded_count,
		"migrated_from_legacy": migrated_from_legacy,
		"source_version": str(migration_report.get("source_version", "2")) if migrated_from_legacy else "2",
		"slot_id": _slot_id,
		"world_seed": _world_seed,
		"actor_count": _committed_records.size(),
		"npc_count": npc_count,
		"duplicate_npc_count": 0,
		"replaced_chancellor_count": int(migration_report.get("replaced_chancellor_count", 0)),
		"preserved_named_npc_count": int(migration_report.get("preserved_named_npc_count", 0)),
		"missing_asset_gap_count": int(migration_report.get("missing_asset_gap_count", 0)),
		"character_digest_sha256": _committed_character_digest,
		"snapshot_digest_sha256": _committed_snapshot_digest,
		"rust_hub_digest": _get_hub_rust_digest(hub),
		"records": _committed_records.duplicate(true),
		"player_progress": _player_progress.duplicate(true),
		"npc_outfits": _npc_outfits.duplicate(true),
		"warnings": migration_report.get("warnings", []) if migrated_from_legacy else [],
		"state_mutated": true,
	}


## Projects a canonical V7 Option-3 recipe onto the frozen Rust `seed_core` v2
## serde enum boundary without mutating the canonical GDScript V7 recipe.
static func sanitize_recipe_for_rust_hub(recipe: Dictionary) -> Dictionary:
	var out: Dictionary = recipe.duplicate(true)
	out["faceStyle"] = "sculpted_c3"
	var eye_s: String = str(out.get("eyeShapeId", DEFAULT_EYE_SHAPE_ID))
	if not VALID_EYE_SHAPE_IDS.has(eye_s):
		out["eyeShapeId"] = DEFAULT_EYE_SHAPE_ID
	var nose_s: String = str(out.get("noseStyleId", DEFAULT_NOSE_STYLE_ID))
	if not VALID_NOSE_STYLE_IDS.has(nose_s):
		out["noseStyleId"] = DEFAULT_NOSE_STYLE_ID
	var mouth_s: String = str(out.get("mouthStyleId", DEFAULT_MOUTH_STYLE_ID))
	if not VALID_MOUTH_STYLE_IDS.has(mouth_s):
		out["mouthStyleId"] = DEFAULT_MOUTH_STYLE_ID
	return out


func _sync_records_into_hub(hub: Node, records: Dictionary) -> bool:
	if hub == null or not is_instance_valid(hub):
		return true
	if not hub.has_method("register_character_v2"):
		return true
	if hub.has_method("get_rust_hub_node") and hub.has_method("get_character_motion_node"):
		var rn: Variant = hub.call("get_rust_hub_node")
		var mn: Variant = hub.call("get_character_motion_node")
		if rn == null and mn == null:
			return true
	var keys: Array = records.keys()
	keys.sort_custom(func(a: Variant, b: Variant) -> bool: return str(a) < str(b))
	for k_v: Variant in keys:
		var rec: Dictionary = records[k_v] as Dictionary
		var recipe: Dictionary = sanitize_recipe_for_rust_hub(rec.get("appearanceRecipe", {}) as Dictionary)
		var res_v: Variant = hub.call("register_character_v2", recipe)
		if res_v is Dictionary and not bool((res_v as Dictionary).get("ok", false)):
			if str((res_v as Dictionary).get("code", "")) == "bridge_unavailable":
				return true
			push_warning("Character snapshot rejected for %s: %s" % [k_v, res_v])
			return false
	return true

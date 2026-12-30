class_name NpcAppearancePresenter
extends RefCounted

## WP-AC28: Authoritative NPC Appearance & Real Equipment Projection Controller.
##
## Replaces legacy hardcoded single-surcoat NPC spawning with deterministic,
## culturally authentic, modular character assembly backed by:
## - `data/characters/{cultural_wardrobes,palette_sets,steppe_outfits,body_profiles,rig_profiles}.json`
## - `SeedSubsystemHub` v2 authoritative identity, inventory & 2PC equipment transactions
##   (untyped `Node` bridge; works seamlessly both with and without a live Rust hub bound)
## - `AvatarRig` v2 (20 body + 5 facial + 2 split-skirt bones, non-destructive hair coexistence,
##   per-instance shader palette isolation)
## - `CharacterAssembler` + `WearableFitter` v2 (4 concentric shell layers L1..L4,
##   refcount `bodyMask`, protected zone enforcement, split-skirt & XPBD `ClothRig` garments)
##
## Zero hardcoded `c3_ms_garment_suncrest_chancellor_surcoat` defaults for general town citizens.
## Preserves named NPC story identity, roles, dialogue hooks, and pinned signature items.
## Handles all 5 live equipment lifecycle events:
##   `purchase`, `gift`, `unequip`, `replace`, `break`.

const Outfit = preload("res://scripts/seed_npc_outfit.gd")
const Wardrobe = preload("res://scripts/seed_wardrobe_runtime.gd")
const Armory = preload("res://scripts/seed_armory.gd")
const FpGrip = preload("res://scripts/seed_fp_grip.gd")
const ToolInstrumentMotion = preload("res://scripts/motion/npc_tool_instrument_motion.gd")
const CosmeticsV7 := preload("res://scripts/studio_stage_cosmetics.gd")
const FacialChannelsScript := preload("res://scripts/facial_channels.gd")
const FitterV7 := preload("res://scripts/wearable_fitter.gd")
const PopulationRegistryScript := preload("res://scripts/npc_population/npc_population_registry.gd")

const TRAVELER_WEARABLE_ROLES: Array[String] = [
	"traveler", "merchant", "harbor_merchant", "scout", "ranger",
	"hunter", "courier", "peddler", "herbalist", "harbor", "sailor",
]
const TRAVELER_WEARABLE_EXCLUDED_CATEGORIES: Array[String] = ["prop", "weapon_tool"]

const PROFESSION_ARMORY_WEAPONS: Dictionary = {
	"guard": {
		"main_hand": "c9_wpn_dawn_giltridge_longsword",
		"spear": "c9_wpn_frostpass_armorbreak_pike",
		"off_hand": "c9_wpn_holycrest_gilt_towershield",
		"regional_variants": {
			"frostgate": {"main_hand": "rga_frostgate_blueflame_halberd", "spear": "rga_frostgate_blueflame_halberd", "off_hand": "rga_frostgate_glacier_tower_shield"},
			"desert": {"main_hand": "rga_desert_scimitar_sunblade", "off_hand": "rga_desert_caravan_bronze_buckler"},
			"steppe": {"main_hand": "rga_steppe_nomad_lance_pennant", "spear": "rga_steppe_nomad_lance_pennant", "off_hand": ""},
			"blacksail": {"main_hand": "mra_pirate_t1_boarding_cutlass", "off_hand": "mra_pirate_t2_barnacle_buckler"},
			"morningstar": {"main_hand": "c9_wpn_dawn_giltridge_longsword", "off_hand": "shd_morningstar_suncrest_heater_shield"},
			"copperanvil": {"main_hand": "rga_copperanvil_steam_warhammer", "off_hand": "shd_copperanvil_riveted_tower_bulwark"},
			"silverwoods": {"main_hand": "c9_wpn_silvermoon_birch_spear", "spear": "c9_wpn_silvermoon_birch_spear", "off_hand": "shd_silverwoods_living_oak_kite_shield"},
			"drow": {"main_hand": "mra_drow_t2_venom_curved_sabre", "off_hand": "shd_drow_chitin_crescent_targe"},
			"ironthorn": {"main_hand": "rng_ironthorn_barbed_frost_javelin", "spear": "rng_ironthorn_barbed_frost_javelin", "off_hand": "rga_frostgate_glacier_tower_shield"},
			"sunspire": {"main_hand": "wpn_sunspire_gilded_katar_blade", "off_hand": "rga_desert_caravan_bronze_buckler"},
			"deepwell": {"main_hand": "wpn_deepwell_amethyst_runeblade", "off_hand": "shd_drow_chitin_crescent_targe"},
			"greyharbor": {"main_hand": "swd_greyharbor_admiral_basket_cutlass", "off_hand": "c5_wt_shd_greyharbor_compass_brass_buckler"},
			"morningstar_arming": {"main_hand": "swd_morningstar_dawnbreaker_arming_sword", "off_hand": "shd_morningstar_suncrest_heater_shield"},
			"ironthorn_broadsword": {"main_hand": "swd_ironthorn_frostbite_broadsword", "off_hand": "rga_frostgate_glacier_tower_shield"},
			"copperanvil_gladius": {"main_hand": "swd_copperanvil_runed_shortsword_gladius", "off_hand": "shd_copperanvil_riveted_tower_bulwark"},
			"sunspire_saber": {"main_hand": "swd_sunspire_crescent_shamshir_saber", "off_hand": ""},
			"silverwoods_rapier": {"main_hand": "swd_silverwoods_moonleaf_estoc_rapier", "off_hand": ""},
		},
	},
	"paladin": {
		"main_hand": "c9_wpn_dawn_giltridge_longsword",
		"off_hand": "shd_morningstar_suncrest_heater_shield",
		"regional_variants": {
			"morningstar": {"main_hand": "c9_wpn_dawn_giltridge_longsword", "off_hand": "shd_morningstar_suncrest_heater_shield"},
			"crusader": {"main_hand": "wpn_morningstar_sunburst_flail", "off_hand": "shd_morningstar_suncrest_heater_shield"},
			"copperanvil": {"main_hand": "rga_copperanvil_steam_warhammer", "off_hand": "shd_copperanvil_riveted_tower_bulwark"},
			"silverwoods": {"main_hand": "c9_wpn_silvermoon_birch_spear", "off_hand": "shd_silverwoods_living_oak_kite_shield"},
			"sunburst_mace": {"main_hand": "mce_morningstar_sunburst_flanged_mace", "off_hand": "shd_morningstar_suncrest_heater_shield"},
			"dawnbreaker_sword": {"main_hand": "swd_morningstar_dawnbreaker_arming_sword", "off_hand": "shd_morningstar_suncrest_heater_shield"},
			"ironthorn": {"main_hand": "mce_ironthorn_glacier_spiked_morningstar", "off_hand": "rga_frostgate_glacier_tower_shield"},
		},
	},
	"town_guard": {
		"main_hand": "c9_wpn_dawn_giltridge_longsword",
		"spear": "c9_wpn_frostpass_armorbreak_pike",
		"off_hand": "c9_wpn_holycrest_gilt_towershield",
		"regional_variants": {
			"frostgate": {"main_hand": "rga_frostgate_blueflame_halberd", "spear": "rga_frostgate_blueflame_halberd", "off_hand": "rga_frostgate_glacier_tower_shield"},
			"desert": {"main_hand": "rga_desert_scimitar_sunblade", "off_hand": "rga_desert_caravan_bronze_buckler"},
			"steppe": {"main_hand": "rga_steppe_nomad_lance_pennant", "spear": "rga_steppe_nomad_lance_pennant", "off_hand": ""},
		},
	},
	"blacksmith": {
		"main_hand": "c2_wep_copperanvil_runic_warhammer",
		"tool": "tl_dwf_copperanvil_runic_tongs",
		"off_hand": "",
		"regional_variants": {
			"copperanvil": {"main_hand": "rga_copperanvil_steam_warhammer", "off_hand": ""},
			"copperanvil_warhammer": {"main_hand": "mce_copperanvil_runed_forge_warhammer", "off_hand": ""},
		},
	},
	"smith": {
		"main_hand": "c2_wep_copperanvil_runic_warhammer",
		"tool": "tl_dwf_copperanvil_runic_tongs",
		"off_hand": "",
		"regional_variants": {
			"copperanvil": {"main_hand": "rga_copperanvil_steam_warhammer", "off_hand": ""},
			"copperanvil_warhammer": {"main_hand": "mce_copperanvil_runed_forge_warhammer", "off_hand": ""},
		},
	},
	"hunter": {
		"main_hand": "c2_wep_emeraldbough_heartwood_longbow",
		"off_hand": "",
		"regional_variants": {
			"steppe": {"main_hand": "rga_steppe_khan_compound_bow", "off_hand": ""},
			"underdark": {"main_hand": "mra_drow_t3_spidersilk_hand_crossbow", "off_hand": ""},
			"silverwoods": {"main_hand": "rng_silverwoods_starbough_longbow", "off_hand": ""},
			"copperanvil": {"main_hand": "rng_copperanvil_geared_heavy_arbalest", "off_hand": ""},
			"blacksail": {"main_hand": "rng_blacksail_flintlock_boarding_blunderbuss", "off_hand": ""},
			"ironthorn": {"main_hand": "rng_ironthorn_barbed_frost_javelin", "off_hand": ""},
		},
	},
	"ranger": {
		"main_hand": "c4_eb_wep_yew_heart_recurve_longbow",
		"off_hand": "",
		"regional_variants": {
			"steppe": {"main_hand": "rga_steppe_khan_compound_bow", "off_hand": ""},
			"underdark": {"main_hand": "mra_drow_t3_spidersilk_hand_crossbow", "off_hand": ""},
			"silverwoods": {"main_hand": "rng_silverwoods_starbough_longbow", "off_hand": ""},
			"copperanvil": {"main_hand": "rng_copperanvil_geared_heavy_arbalest", "off_hand": ""},
			"steppe_nomad": {"main_hand": "rng_steppe_composite_horse_bow", "off_hand": ""},
			"blacksail": {"main_hand": "rng_blacksail_flintlock_boarding_blunderbuss", "off_hand": ""},
			"drow": {"main_hand": "rng_drow_hand_spider_crossbow", "off_hand": "shd_drow_chitin_crescent_targe"},
			"ironthorn": {"main_hand": "rng_ironthorn_barbed_frost_javelin", "off_hand": ""},
		},
	},
	"archer": {
		"main_hand": "rng_silverwoods_starbough_longbow",
		"off_hand": "",
		"regional_variants": {
			"silverwoods": {"main_hand": "rng_silverwoods_starbough_longbow", "off_hand": ""},
			"copperanvil": {"main_hand": "rng_copperanvil_geared_heavy_arbalest", "off_hand": ""},
			"steppe": {"main_hand": "rng_steppe_composite_horse_bow", "off_hand": ""},
			"blacksail": {"main_hand": "rng_blacksail_flintlock_boarding_blunderbuss", "off_hand": ""},
			"drow": {"main_hand": "rng_drow_hand_spider_crossbow", "off_hand": "shd_drow_chitin_crescent_targe"},
			"ironthorn": {"main_hand": "rng_ironthorn_barbed_frost_javelin", "off_hand": ""},
		},
	},
	"scout": {
		"main_hand": "c2_wep_emeraldbough_heartwood_longbow",
		"off_hand": "",
		"regional_variants": {
			"steppe": {"main_hand": "rga_steppe_khan_compound_bow", "off_hand": ""},
			"underdark": {"main_hand": "rga_underdark_drow_twin_daggers", "off_hand": ""},
			"morningstar": {"main_hand": "c9_wpn_dawn_giltridge_longsword", "off_hand": "off_morningstar_dawn_storm_lantern", "sidearm_weapon_id": "skm_morningstar_sunburst_main_gauche"},
			"ironthorn": {"main_hand": "skm_ironthorn_frost_francisca_axe", "off_hand": ""},
			"silverwoods": {"main_hand": "skm_silverwoods_leafguard_sai_blade", "off_hand": ""},
			"sunspire": {"main_hand": "skm_sunspire_curved_jambiya_dagger", "off_hand": ""},
			"copperanvil": {"main_hand": "skm_copperanvil_runed_miners_hatchet", "off_hand": "off_copperanvil_deepdelve_miners_lamp"},
			"greyharbor": {"main_hand": "skm_greyharbor_boarding_parrying_dirk", "off_hand": "c5_wt_shd_greyharbor_compass_brass_buckler"},
		},
	},
	"mage": {
		"main_hand": "c9_wpn_astrolabe_brasshoop_staff",
		"off_hand": "shd_scholar_chained_astral_grimoire",
		"arcane_variants": {
			"fire": "arc_wep_pyroclasm_ember_wand",
			"frost": "arc_wep_glacier_prism_staff",
			"lightning": "arc_wep_tempest_copper_coil_staff",
			"arcane": "arc_wep_astral_orrery_scepter",
			"shadow": "arc_wep_void_obsidian_wand",
			"nature": "arc_wep_emerald_briar_heart_staff",
			"holy": "arc_wep_dawn_sunburst_scepter_mace",
			"earth": "arc_wep_runestone_basalt_greatstaff",
		},
		"regional_variants": {
			"mistfen": {"main_hand": "rga_mistfen_willow_druid_staff", "off_hand": ""},
			"underdark": {"main_hand": "arc_wep_void_obsidian_wand", "off_hand": "off_drow_abyssal_soul_chalice"},
			"silver_spire": {"main_hand": "arc_wep_astral_orrery_scepter", "off_hand": "shd_scholar_chained_astral_grimoire"},
			"academy_astral": {"main_hand": "arc_wep_astral_orrery_scepter", "off_hand": "off_silver_spire_astral_armillary_orb"},
			"silverwoods": {"main_hand": "bld_silverwoods_twin_vine_leafblade", "off_hand": "off_emeraldbough_spirit_bloom_totem"},
			"cinder_abyss": {"main_hand": "arc_wep_pyroclasm_ember_wand", "off_hand": "grm_cinder_pyromancy_ember_codex"},
			"frostpeak": {"main_hand": "arc_wep_glacier_prism_staff", "off_hand": "grm_frostpeak_cryomancy_rime_tome"},
			"copperanvil": {"main_hand": "arc_wep_tempest_copper_coil_staff", "off_hand": "grm_copperanvil_stormcall_coil_folio"},
			"emerald_archdruid": {"main_hand": "arc_wep_emerald_briar_heart_staff", "off_hand": "grm_silverwoods_verdant_bloom_codex"},
			"drow_eclipse": {"main_hand": "arc_wep_void_obsidian_wand", "off_hand": "grm_drow_umbral_eclipse_grimoire"},
			"silver_spire_archmage": {"main_hand": "arc_wep_astral_orrery_scepter", "off_hand": "grm_silver_spire_astral_starchart_folio"},
		},
	},
	"scholar": {
		"main_hand": "c9_wpn_astrolabe_brasshoop_staff",
		"tool": "tl_ast_scholar_brass_dividers",
		"off_hand": "shd_scholar_chained_astral_grimoire",
		"arcane_variants": {
			"arcane": "arc_wep_astral_orrery_scepter",
			"frost": "arc_wep_glacier_prism_staff",
			"lightning": "arc_wep_tempest_copper_coil_staff",
			"holy": "arc_wep_dawn_sunburst_scepter_mace",
			"fire": "arc_wep_pyroclasm_ember_wand",
			"shadow": "arc_wep_void_obsidian_wand",
			"nature": "arc_wep_emerald_briar_heart_staff",
			"earth": "arc_wep_runestone_basalt_greatstaff",
		},
		"regional_variants": {
			"silver_spire": {"main_hand": "arc_wep_astral_orrery_scepter", "off_hand": "shd_scholar_chained_astral_grimoire"},
			"academy_astral": {"main_hand": "arc_wep_astral_orrery_scepter", "off_hand": "off_silver_spire_astral_armillary_orb"},
			"silver_spire_archmage": {"main_hand": "arc_wep_astral_orrery_scepter", "off_hand": "grm_silver_spire_astral_starchart_folio"},
		},
	},
	"cleric": {
		"main_hand": "arc_wep_dawn_sunburst_scepter_mace",
		"off_hand": "",
		"regional_variants": {
			"mistfen": {"main_hand": "rga_mistfen_abbey_bell_flail", "off_hand": "off_sunken_bell_plague_censer"},
			"sunken_bell": {"main_hand": "rga_mistfen_abbey_bell_flail", "off_hand": "off_sunken_bell_plague_censer"},
			"morningstar": {"main_hand": "mce_morningstar_sunburst_flanged_mace", "off_hand": "shd_morningstar_suncrest_heater_shield"},
			"sunspire": {"main_hand": "mce_sunspire_solar_lotus_scepter", "off_hand": ""},
			"ironthorn": {"main_hand": "mce_ironthorn_glacier_spiked_morningstar", "off_hand": ""},
		},
	},
	"druid": {
		"main_hand": "rga_mistfen_willow_druid_staff",
		"off_hand": "off_emeraldbough_spirit_bloom_totem",
		"arcane_variants": {
			"nature": "arc_wep_emerald_briar_heart_staff",
		},
		"regional_variants": {
			"silverwoods": {"main_hand": "bld_silverwoods_twin_vine_leafblade", "off_hand": "off_emeraldbough_spirit_bloom_totem"},
			"sunken_bell": {"main_hand": "rga_mistfen_abbey_bell_flail", "off_hand": "off_sunken_bell_plague_censer"},
			"verdant_bloom": {"main_hand": "arc_wep_emerald_briar_heart_staff", "off_hand": "grm_silverwoods_verdant_bloom_codex"},
			"ironwood_shillelagh": {"main_hand": "mce_silverwoods_ironwood_druid_shillelagh", "off_hand": "off_emeraldbough_spirit_bloom_totem"},
		},
	},
	"merchant": {"main_hand": "c6_mhg_wep_lantern_shark_staff", "off_hand": ""},
	"harbor_merchant": {"main_hand": "c6_mhg_wep_lantern_shark_staff", "off_hand": ""},
	"harbor": {
		"main_hand": "c2_wep_greyharbor_brass_guard_cutlass",
		"off_hand": "c5_wt_shd_greyharbor_compass_brass_buckler",
		"sidearm_weapon_id": "skm_greyharbor_boarding_parrying_dirk",
		"regional_variants": {
			"blacksail": {"main_hand": "mra_pirate_t1_boarding_cutlass", "off_hand": "mra_pirate_t2_barnacle_buckler"},
			"admiral": {"main_hand": "swd_greyharbor_admiral_basket_cutlass", "off_hand": "c5_wt_shd_greyharbor_compass_brass_buckler"},
			"bosun": {"main_hand": "mce_greyharbor_boarding_belaying_maul", "off_hand": "c5_wt_shd_greyharbor_compass_brass_buckler"},
		},
	},
	"sailor": {
		"main_hand": "mce_greyharbor_boarding_belaying_maul",
		"off_hand": "c5_wt_shd_greyharbor_compass_brass_buckler",
		"regional_variants": {
			"greyharbor": {"main_hand": "mce_greyharbor_boarding_belaying_maul", "off_hand": "c5_wt_shd_greyharbor_compass_brass_buckler"},
			"admiral": {"main_hand": "swd_greyharbor_admiral_basket_cutlass", "off_hand": "c5_wt_shd_greyharbor_compass_brass_buckler"},
		},
	},
	"frostgate_guard": {"main_hand": "rga_frostgate_blueflame_halberd", "spear": "rga_frostgate_blueflame_halberd", "off_hand": "rga_frostgate_glacier_tower_shield"},
	"desert_guard": {"main_hand": "rga_desert_scimitar_sunblade", "off_hand": "rga_desert_caravan_bronze_buckler"},
	"steppe_rider": {"main_hand": "rga_steppe_nomad_lance_pennant", "spear": "rga_steppe_nomad_lance_pennant", "off_hand": ""},
	"copperanvil_smith": {"main_hand": "rga_copperanvil_steam_warhammer", "off_hand": ""},
	"myconid_adept": {"main_hand": "rga_underdark_myconid_spore_wand", "off_hand": ""},
	"pirate": {
		"main_hand": "mra_pirate_t1_boarding_cutlass",
		"off_hand": "mra_pirate_t2_barnacle_buckler",
		"regional_variants": {
			"blacksail": {"main_hand": "mra_pirate_t1_boarding_cutlass", "off_hand": "shd_blacksail_studded_buckler_and_hook"},
			"blacksail_gunner": {"main_hand": "rng_blacksail_flintlock_boarding_blunderbuss", "off_hand": ""},
		},
	},
	"pyromancer": {"main_hand": "arc_wep_pyroclasm_ember_wand", "off_hand": "grm_cinder_pyromancy_ember_codex"},
	"frost_mage": {"main_hand": "arc_wep_glacier_prism_staff", "off_hand": "grm_frostpeak_cryomancy_rime_tome"},
	"storm_artificer": {"main_hand": "arc_wep_tempest_copper_coil_staff", "off_hand": "grm_copperanvil_stormcall_coil_folio"},
	"astral_sage": {"main_hand": "arc_wep_astral_orrery_scepter", "off_hand": "off_silver_spire_astral_armillary_orb"},
	"void_warlock": {"main_hand": "arc_wep_void_obsidian_wand", "off_hand": "off_drow_abyssal_soul_chalice"},
	"geomancer": {"main_hand": "arc_wep_runestone_basalt_greatstaff", "off_hand": ""},
	"bard": {
		"main_hand": "ins_elv_silverwoods_star_lyre",
		"off_hand": "",
		"regional_variants": {
			"desert": {"main_hand": "ins_des_oasis_carved_oud", "off_hand": ""},
			"oasis_caravan": {"main_hand": "ins_des_oasis_carved_oud", "off_hand": ""},
			"frostgate": {"main_hand": "ins_alp_frostgate_curved_bugle", "off_hand": ""},
			"silverwoods": {"main_hand": "ins_elv_silverwoods_star_lyre", "off_hand": ""},
			"copperanvil": {"main_hand": "ins_dwf_copperanvil_brass_hunt_horn", "off_hand": ""},
			"steppe": {"main_hand": "ins_stp_nomad_frame_tambourine", "off_hand": ""},
			"underdark": {"main_hand": "ins_udk_myconid_chime_kalimba", "off_hand": ""},
		},
	},
	"alchemist": {
		"main_hand": "tl_mir_mistfen_herbal_sickle",
		"tool": "tl_mir_mistfen_herbal_sickle",
		"off_hand": "",
		"regional_variants": {
			"mistfen": {"main_hand": "tl_mir_mistfen_herbal_sickle", "off_hand": ""},
		},
	},
	"woodcutter": {
		"main_hand": "tl_for_emerald_lumber_felling_axe",
		"tool": "tl_for_emerald_lumber_felling_axe",
		"off_hand": "",
		"regional_variants": {
			"emerald_bough": {"main_hand": "tl_for_emerald_lumber_felling_axe", "off_hand": ""},
		},
	},
	"miner": {
		"main_hand": "tl_udk_deepwell_crystal_pickaxe",
		"tool": "tl_udk_deepwell_crystal_pickaxe",
		"off_hand": "",
		"regional_variants": {
			"underdark": {"main_hand": "tl_udk_deepwell_crystal_pickaxe", "off_hand": ""},
			"copperanvil": {"main_hand": "bld_copperanvil_runic_masterwork_dirk", "off_hand": "off_copperanvil_deepdelve_miners_lamp", "sidearm_weapon_id": "skm_copperanvil_runed_miners_hatchet"},
		},
	},
	"cook": {
		"main_hand": "tl_tvn_master_cook_copper_ladle",
		"tool": "tl_tvn_master_cook_copper_ladle",
		"off_hand": "",
		"regional_variants": {
			"morningstar_capital": {"main_hand": "tl_tvn_master_cook_copper_ladle", "off_hand": ""},
		},
	},
	"guard_halberdier": {
		"main_hand": "pol_morningstar_sunblade_halberd",
		"spear": "pol_morningstar_sunblade_halberd",
		"off_hand": "",
		"regional_variants": {
			"morningstar": {"main_hand": "pol_morningstar_sunblade_halberd", "spear": "pol_morningstar_sunblade_halberd", "off_hand": ""},
			"copperanvil": {"main_hand": "pol_copperanvil_runic_forge_bardiche", "spear": "pol_copperanvil_runic_forge_bardiche", "off_hand": ""},
			"silverwoods": {"main_hand": "pol_silverwoods_moonleaf_glaive", "spear": "pol_silverwoods_moonleaf_glaive", "off_hand": ""},
			"blacksail": {"main_hand": "pol_blacksail_boarding_harpoon_pike", "spear": "pol_blacksail_boarding_harpoon_pike", "off_hand": ""},
			"ironthorn": {"main_hand": "pol_ironthorn_glacial_partisan_spear", "spear": "pol_ironthorn_glacial_partisan_spear", "off_hand": ""},
			"drow": {"main_hand": "pol_drow_obsidian_trident_scourge", "spear": "pol_drow_obsidian_trident_scourge", "off_hand": ""},
		},
	},
	"rogue": {
		"main_hand": "bld_morningstar_gilded_parrying_dagger",
		"off_hand": "",
		"regional_variants": {
			"morningstar": {"main_hand": "bld_morningstar_gilded_parrying_dagger", "off_hand": "", "sidearm_weapon_id": "skm_morningstar_sunburst_main_gauche"},
			"steppe": {"main_hand": "bld_desert_curved_sun_scimitar", "off_hand": ""},
			"silverwoods": {"main_hand": "bld_silverwoods_twin_vine_leafblade", "off_hand": "", "sidearm_weapon_id": "skm_silverwoods_leafguard_sai_blade"},
			"blacksail": {"main_hand": "bld_blacksail_basket_boarding_cutlass", "off_hand": ""},
			"drow": {"main_hand": "bld_drow_serpentine_venom_kris", "off_hand": ""},
			"copperanvil": {"main_hand": "bld_copperanvil_runic_masterwork_dirk", "off_hand": "", "sidearm_weapon_id": "skm_copperanvil_runed_miners_hatchet"},
			"sunspire": {"main_hand": "wpn_sunspire_gilded_katar_blade", "off_hand": "", "sidearm_weapon_id": "skm_sunspire_curved_jambiya_dagger"},
			"emerald_bough": {"main_hand": "wpn_emerald_moonleaf_war_chakram", "off_hand": ""},
			"greyharbor": {"main_hand": "skm_greyharbor_boarding_parrying_dirk", "off_hand": "c5_wt_shd_greyharbor_compass_brass_buckler"},
			"ironthorn": {"main_hand": "skm_ironthorn_frost_francisca_axe", "off_hand": ""},
		},
	},
	"assassin": {
		"main_hand": "bld_drow_serpentine_venom_kris",
		"off_hand": "",
		"regional_variants": {
			"morningstar": {"main_hand": "bld_morningstar_gilded_parrying_dagger", "off_hand": ""},
			"copperanvil": {"main_hand": "bld_copperanvil_runic_masterwork_dirk", "off_hand": ""},
			"silverwoods": {"main_hand": "bld_silverwoods_twin_vine_leafblade", "off_hand": ""},
			"drow": {"main_hand": "bld_drow_serpentine_venom_kris", "off_hand": ""},
			"sunspire": {"main_hand": "wpn_sunspire_gilded_katar_blade", "off_hand": ""},
		},
	},
	"champion": {
		"main_hand": "hvy_morningstar_dawnbreaker_claymore",
		"off_hand": "",
		"regional_variants": {
			"morningstar": {"main_hand": "hvy_morningstar_dawnbreaker_claymore", "off_hand": ""},
			"copperanvil": {"main_hand": "hvy_copperanvil_furnace_greatmaul", "off_hand": ""},
			"ironthorn": {"main_hand": "hvy_ironthorn_glacier_cleaver_greataxe", "off_hand": ""},
			"steppe": {"main_hand": "hvy_steppe_nomad_curved_nodachi_saber", "off_hand": ""},
			"cinder": {"main_hand": "hvy_cinder_obsidian_executioner_blade", "off_hand": ""},
			"silverwoods": {"main_hand": "hvy_silverwoods_heartwood_warstaff_maul", "off_hand": ""},
			"crusader": {"main_hand": "wpn_morningstar_sunburst_flail", "off_hand": "shd_morningstar_suncrest_heater_shield"},
			"vanguard": {"main_hand": "wpn_ironthorn_spiked_morningstar", "off_hand": "rga_frostgate_glacier_tower_shield"},
			"sunspire": {"main_hand": "wpn_sunspire_gilded_katar_blade", "off_hand": ""},
			"deepwell": {"main_hand": "wpn_deepwell_amethyst_runeblade", "off_hand": ""},
			"morningstar_sun_paladin": {"main_hand": "mce_morningstar_sunburst_flanged_mace", "off_hand": "shd_morningstar_suncrest_heater_shield"},
			"ironthorn_glacier_warden": {"main_hand": "mce_ironthorn_glacier_spiked_morningstar", "off_hand": "rga_frostgate_glacier_tower_shield"},
			"copperanvil_hearth_breaker": {"main_hand": "mce_copperanvil_runed_forge_warhammer", "off_hand": "shd_copperanvil_riveted_tower_bulwark"},
			"sunspire_solar_vizier": {"main_hand": "mce_sunspire_solar_lotus_scepter", "off_hand": ""},
			"silverwoods_thorn_druid": {"main_hand": "mce_silverwoods_ironwood_druid_shillelagh", "off_hand": "off_emeraldbough_spirit_bloom_totem"},
			"greyharbor_deck_bosun": {"main_hand": "mce_greyharbor_boarding_belaying_maul", "off_hand": "c5_wt_shd_greyharbor_compass_brass_buckler"},
			"greyharbor_admiral": {"main_hand": "swd_greyharbor_admiral_basket_cutlass", "off_hand": "c5_wt_shd_greyharbor_compass_brass_buckler"},
		},
	},
	"captain": {
		"main_hand": "c9_wpn_dawn_giltridge_longsword",
		"spear": "pol_morningstar_sunblade_halberd",
		"off_hand": "shd_morningstar_suncrest_heater_shield",
		"sidearm_weapon_id": "std_morningstar_sunburst_warhorn",
		"regional_variants": {
			"morningstar": {"main_hand": "hvy_morningstar_dawnbreaker_claymore", "spear": "pol_morningstar_sunblade_halberd", "off_hand": "", "sidearm_weapon_id": "std_morningstar_sunburst_warhorn"},
			"copperanvil": {"main_hand": "pol_copperanvil_runic_forge_bardiche", "spear": "pol_copperanvil_runic_forge_bardiche", "off_hand": "", "sidearm_weapon_id": "std_copperanvil_bronze_signal_trumpet"},
			"silverwoods": {"main_hand": "pol_silverwoods_moonleaf_glaive", "spear": "pol_silverwoods_moonleaf_glaive", "off_hand": ""},
			"blacksail": {"main_hand": "bld_blacksail_basket_boarding_cutlass", "spear": "pol_blacksail_boarding_harpoon_pike", "off_hand": "shd_blacksail_studded_buckler_and_hook"},
			"greyharbor": {"main_hand": "c2_wep_greyharbor_brass_guard_cutlass", "spear": "std_greyharbor_admiralty_ensign_pike", "off_hand": "c5_wt_shd_greyharbor_compass_brass_buckler"},
			"steppe": {"main_hand": "bld_desert_curved_sun_scimitar", "off_hand": ""},
			"sunspire": {"main_hand": "bld_desert_curved_sun_scimitar", "spear": "std_sunspire_crescent_horse_tail_tugh", "off_hand": ""},
			"ironthorn": {"main_hand": "pol_ironthorn_glacial_partisan_spear", "spear": "pol_ironthorn_glacial_partisan_spear", "off_hand": "", "sidearm_weapon_id": "std_ironthorn_frost_ram_warhorn"},
			"drow": {"main_hand": "pol_drow_obsidian_trident_scourge", "spear": "pol_drow_obsidian_trident_scourge", "off_hand": ""},
			"greyharbor_admiral": {"main_hand": "swd_greyharbor_admiral_basket_cutlass", "spear": "std_greyharbor_admiralty_ensign_pike", "off_hand": "c5_wt_shd_greyharbor_compass_brass_buckler"},
			"sunspire_saber": {"main_hand": "swd_sunspire_crescent_shamshir_saber", "spear": "std_sunspire_crescent_horse_tail_tugh", "off_hand": ""},
			"silverwoods_estoc": {"main_hand": "swd_silverwoods_moonleaf_estoc_rapier", "spear": "pol_silverwoods_moonleaf_glaive", "off_hand": ""},
			"ironthorn_broadsword": {"main_hand": "swd_ironthorn_frostbite_broadsword", "off_hand": "rga_frostgate_glacier_tower_shield"},
			"copperanvil_hearth_breaker": {"main_hand": "mce_copperanvil_runed_forge_warhammer", "off_hand": "shd_copperanvil_riveted_tower_bulwark"},
			"morningstar_sun_paladin": {"main_hand": "mce_morningstar_sunburst_flanged_mace", "off_hand": "shd_morningstar_suncrest_heater_shield"},
		},
	},
	"berserker": {
		"main_hand": "hvy_ironthorn_glacier_cleaver_greataxe",
		"off_hand": "",
		"regional_variants": {
			"ironthorn": {"main_hand": "hvy_ironthorn_glacier_cleaver_greataxe", "off_hand": ""},
			"copperanvil": {"main_hand": "hvy_copperanvil_furnace_greatmaul", "off_hand": ""},
			"steppe": {"main_hand": "hvy_steppe_nomad_curved_nodachi_saber", "off_hand": ""},
			"cinder": {"main_hand": "hvy_cinder_obsidian_executioner_blade", "off_hand": ""},
			"silverwoods": {"main_hand": "hvy_silverwoods_heartwood_warstaff_maul", "off_hand": ""},
			"copperanvil_sapper": {"main_hand": "wpn_copperanvil_runed_war_pick", "off_hand": ""},
		},
	},
	"gatewatch_scout": {
		"main_hand": "c9_wpn_dawn_giltridge_longsword",
		"off_hand": "off_morningstar_dawn_storm_lantern",
	},
	"plague_friar": {
		"main_hand": "rga_mistfen_abbey_bell_flail",
		"off_hand": "off_sunken_bell_plague_censer",
	},
	"astromancer": {
		"main_hand": "arc_wep_astral_orrery_scepter",
		"off_hand": "off_silver_spire_astral_armillary_orb",
	},
	"deep_delver": {
		"main_hand": "bld_copperanvil_runic_masterwork_dirk",
		"tool": "tl_udk_deepwell_crystal_pickaxe",
		"off_hand": "off_copperanvil_deepdelve_miners_lamp",
	},
	"drow_arcanist": {
		"main_hand": "arc_wep_void_obsidian_wand",
		"off_hand": "off_drow_abyssal_soul_chalice",
	},
	"morningstar_crusader_paladin": {
		"main_hand": "wpn_morningstar_sunburst_flail",
		"off_hand": "shd_morningstar_suncrest_heater_shield",
	},
	"copperanvil_ironbreaker_captain": {
		"main_hand": "wpn_copperanvil_runed_war_pick",
		"off_hand": "",
	},
	"ironthorn_trench_vanguard": {
		"main_hand": "wpn_ironthorn_spiked_morningstar",
		"off_hand": "rga_frostgate_glacier_tower_shield",
	},
	"emerald_bough_gale_dancer": {
		"main_hand": "wpn_emerald_moonleaf_war_chakram",
		"off_hand": "",
	},
	"sunspire_citadel_duelist": {
		"main_hand": "wpn_sunspire_gilded_katar_blade",
		"off_hand": "",
	},
	"deepwell_rift_warden": {
		"main_hand": "wpn_deepwell_amethyst_runeblade",
		"off_hand": "",
	},
	"herald": {
		"main_hand": "std_morningstar_sunburst_warhorn",
		"off_hand": "shd_morningstar_suncrest_heater_shield",
		"regional_variants": {
			"morningstar": {"main_hand": "std_morningstar_sunburst_warhorn", "off_hand": "shd_morningstar_suncrest_heater_shield"},
			"ironthorn": {"main_hand": "std_ironthorn_frost_ram_warhorn", "off_hand": "rga_frostgate_glacier_tower_shield"},
			"copperanvil": {"main_hand": "std_copperanvil_bronze_signal_trumpet", "off_hand": "shd_copperanvil_riveted_tower_bulwark"},
			"silverwoods": {"main_hand": "std_silverwoods_living_antler_standard", "spear": "std_silverwoods_living_antler_standard", "off_hand": ""},
			"sunspire": {"main_hand": "std_sunspire_crescent_horse_tail_tugh", "spear": "std_sunspire_crescent_horse_tail_tugh", "off_hand": ""},
			"greyharbor": {"main_hand": "std_greyharbor_admiralty_ensign_pike", "spear": "std_greyharbor_admiralty_ensign_pike", "off_hand": ""},
		},
	},
	"horn_blower": {
		"main_hand": "std_ironthorn_frost_ram_warhorn",
		"off_hand": "",
		"regional_variants": {
			"morningstar": {"main_hand": "std_morningstar_sunburst_warhorn", "off_hand": ""},
			"ironthorn": {"main_hand": "std_ironthorn_frost_ram_warhorn", "off_hand": ""},
			"copperanvil": {"main_hand": "std_copperanvil_bronze_signal_trumpet", "off_hand": ""},
		},
	},
	"standard_bearer": {
		"main_hand": "std_silverwoods_living_antler_standard",
		"spear": "std_silverwoods_living_antler_standard",
		"off_hand": "",
		"regional_variants": {
			"silverwoods": {"main_hand": "std_silverwoods_living_antler_standard", "spear": "std_silverwoods_living_antler_standard", "off_hand": ""},
			"sunspire": {"main_hand": "std_sunspire_crescent_horse_tail_tugh", "spear": "std_sunspire_crescent_horse_tail_tugh", "off_hand": ""},
			"greyharbor": {"main_hand": "std_greyharbor_admiralty_ensign_pike", "spear": "std_greyharbor_admiralty_ensign_pike", "off_hand": ""},
		},
	},
	"morningstar_vanguard_herald": {
		"main_hand": "std_morningstar_sunburst_warhorn",
		"off_hand": "shd_morningstar_suncrest_heater_shield",
	},
	"ironthorn_march_horn_blower": {
		"main_hand": "std_ironthorn_frost_ram_warhorn",
		"off_hand": "rga_frostgate_glacier_tower_shield",
	},
	"copperanvil_shieldwall_trumpeter": {
		"main_hand": "std_copperanvil_bronze_signal_trumpet",
		"off_hand": "shd_copperanvil_riveted_tower_bulwark",
	},
	"silverwoods_glade_standard_bearer": {
		"main_hand": "std_silverwoods_living_antler_standard",
		"spear": "std_silverwoods_living_antler_standard",
		"off_hand": "",
	},
	"sunspire_emirate_captain": {
		"main_hand": "std_sunspire_crescent_horse_tail_tugh",
		"spear": "std_sunspire_crescent_horse_tail_tugh",
		"off_hand": "",
	},
	"greyharbor_flagship_ensign": {
		"main_hand": "std_greyharbor_admiralty_ensign_pike",
		"spear": "std_greyharbor_admiralty_ensign_pike",
		"off_hand": "",
	},
	"skirmisher": {
		"main_hand": "skm_ironthorn_frost_francisca_axe",
		"off_hand": "",
		"regional_variants": {
			"ironthorn": {"main_hand": "skm_ironthorn_frost_francisca_axe", "off_hand": ""},
			"silverwoods": {"main_hand": "skm_silverwoods_leafguard_sai_blade", "off_hand": ""},
			"sunspire": {"main_hand": "skm_sunspire_curved_jambiya_dagger", "off_hand": ""},
			"copperanvil": {"main_hand": "skm_copperanvil_runed_miners_hatchet", "off_hand": "off_copperanvil_deepdelve_miners_lamp"},
			"greyharbor": {"main_hand": "skm_greyharbor_boarding_parrying_dirk", "off_hand": "c5_wt_shd_greyharbor_compass_brass_buckler"},
			"morningstar": {"main_hand": "skm_morningstar_sunburst_main_gauche", "off_hand": ""},
		},
	},
	"duelist": {
		"main_hand": "skm_morningstar_sunburst_main_gauche",
		"off_hand": "",
		"regional_variants": {
			"morningstar": {"main_hand": "skm_morningstar_sunburst_main_gauche", "off_hand": ""},
			"silverwoods": {"main_hand": "skm_silverwoods_leafguard_sai_blade", "off_hand": ""},
			"sunspire": {"main_hand": "skm_sunspire_curved_jambiya_dagger", "off_hand": ""},
			"silverwoods_estoc": {"main_hand": "swd_silverwoods_moonleaf_estoc_rapier", "off_hand": ""},
			"sunspire_shamshir": {"main_hand": "swd_sunspire_crescent_shamshir_saber", "off_hand": ""},
			"greyharbor_admiral": {"main_hand": "swd_greyharbor_admiral_basket_cutlass", "off_hand": "c5_wt_shd_greyharbor_compass_brass_buckler"},
		},
	},
	"corsair": {
		"main_hand": "skm_greyharbor_boarding_parrying_dirk",
		"off_hand": "c5_wt_shd_greyharbor_compass_brass_buckler",
		"regional_variants": {
			"greyharbor": {"main_hand": "skm_greyharbor_boarding_parrying_dirk", "off_hand": "c5_wt_shd_greyharbor_compass_brass_buckler"},
			"ironthorn": {"main_hand": "skm_ironthorn_frost_francisca_axe", "off_hand": ""},
		},
	},
	"ironthorn_frost_skirmisher": {
		"main_hand": "skm_ironthorn_frost_francisca_axe",
		"sidearm_weapon_id": "rng_ironthorn_barbed_frost_javelin",
		"off_hand": "",
	},
	"silverwoods_glade_shadow": {
		"main_hand": "skm_silverwoods_leafguard_sai_blade",
		"off_hand": "",
	},
	"sunspire_dune_assassin": {
		"main_hand": "skm_sunspire_curved_jambiya_dagger",
		"off_hand": "",
	},
	"copperanvil_tunnel_ranger": {
		"main_hand": "skm_copperanvil_runed_miners_hatchet",
		"off_hand": "off_copperanvil_deepdelve_miners_lamp",
	},
	"greyharbor_marine_corsair": {
		"main_hand": "skm_greyharbor_boarding_parrying_dirk",
		"off_hand": "c5_wt_shd_greyharbor_compass_brass_buckler",
	},
	"morningstar_court_duelist": {
		"main_hand": "skm_morningstar_sunburst_main_gauche",
		"off_hand": "",
	},
	"cinder_cult_pyromancer": {
		"main_hand": "arc_wep_pyroclasm_ember_wand",
		"off_hand": "grm_cinder_pyromancy_ember_codex",
	},
	"frostpeak_rime_weaver": {
		"main_hand": "arc_wep_glacier_prism_staff",
		"off_hand": "grm_frostpeak_cryomancy_rime_tome",
	},
	"copperanvil_storm_artificer": {
		"main_hand": "arc_wep_tempest_copper_coil_staff",
		"off_hand": "grm_copperanvil_stormcall_coil_folio",
	},
	"silverwoods_archdruid": {
		"main_hand": "arc_wep_emerald_briar_heart_staff",
		"off_hand": "grm_silverwoods_verdant_bloom_codex",
	},
	"drow_eclipse_arcanist": {
		"main_hand": "arc_wep_void_obsidian_wand",
		"off_hand": "grm_drow_umbral_eclipse_grimoire",
	},
	"silver_spire_archmage": {
		"main_hand": "arc_wep_astral_orrery_scepter",
		"off_hand": "grm_silver_spire_astral_starchart_folio",
	},
	"morningstar_dawnbreaker_knight": {
		"main_hand": "swd_morningstar_dawnbreaker_arming_sword",
		"off_hand": "shd_morningstar_suncrest_heater_shield",
	},
	"ironthorn_frostbite_warden": {
		"main_hand": "swd_ironthorn_frostbite_broadsword",
		"off_hand": "rga_frostgate_glacier_tower_shield",
	},
	"copperanvil_gladius_legionnaire": {
		"main_hand": "swd_copperanvil_runed_shortsword_gladius",
		"off_hand": "shd_copperanvil_riveted_tower_bulwark",
	},
	"sunspire_crescent_cavalier": {
		"main_hand": "swd_sunspire_crescent_shamshir_saber",
		"off_hand": "",
	},
	"silverwoods_moonleaf_duelist": {
		"main_hand": "swd_silverwoods_moonleaf_estoc_rapier",
		"off_hand": "",
	},
	"greyharbor_admiral_captain": {
		"main_hand": "swd_greyharbor_admiral_basket_cutlass",
		"off_hand": "c5_wt_shd_greyharbor_compass_brass_buckler",
	},
	"morningstar_sun_paladin": {
		"main_hand": "mce_morningstar_sunburst_flanged_mace",
		"off_hand": "shd_morningstar_suncrest_heater_shield",
	},
	"ironthorn_glacier_warden": {
		"main_hand": "mce_ironthorn_glacier_spiked_morningstar",
		"off_hand": "rga_frostgate_glacier_tower_shield",
	},
	"copperanvil_hearth_breaker": {
		"main_hand": "mce_copperanvil_runed_forge_warhammer",
		"off_hand": "shd_copperanvil_riveted_tower_bulwark",
	},
	"sunspire_solar_vizier": {
		"main_hand": "mce_sunspire_solar_lotus_scepter",
		"off_hand": "",
	},
	"silverwoods_thorn_druid": {
		"main_hand": "mce_silverwoods_ironwood_druid_shillelagh",
		"off_hand": "off_emeraldbough_spirit_bloom_totem",
	},
	"greyharbor_deck_bosun": {
		"main_hand": "mce_greyharbor_boarding_belaying_maul",
		"off_hand": "c5_wt_shd_greyharbor_compass_brass_buckler",
	},
}

const CULTURAL_BARD_INSTRUMENTS: Dictionary = {
	"desert_oasis": "ins_des_oasis_carved_oud",
	"alpine_frostgate": "ins_alp_frostgate_curved_bugle",
	"elven_silverwoods": "ins_elv_silverwoods_star_lyre",
	"dwarven_copperanvil": "ins_dwf_copperanvil_brass_hunt_horn",
	"steppe_nomad": "ins_stp_nomad_frame_tambourine",
	"underdark_myconid": "ins_udk_myconid_chime_kalimba",
}

const ARTISAN_GUILD_TOOLS: Dictionary = {
	"blacksmith": "tl_dwf_copperanvil_runic_tongs",
	"alchemist": "tl_mir_mistfen_herbal_sickle",
	"woodcutter": "tl_for_emerald_lumber_felling_axe",
	"miner": "tl_udk_deepwell_crystal_pickaxe",
	"scholar": "tl_ast_scholar_brass_dividers",
	"cook": "tl_tvn_master_cook_copper_ladle",
}

const REGIONAL_OFFHAND_SHIELDS: Dictionary = {
	"morningstar": "shd_morningstar_suncrest_heater_shield",
	"copperanvil": "shd_copperanvil_riveted_tower_bulwark",
	"silverwoods": "shd_silverwoods_living_oak_kite_shield",
	"blacksail": "shd_blacksail_studded_buckler_and_hook",
	"drow": "shd_drow_chitin_crescent_targe",
	"silver_spire": "shd_scholar_chained_astral_grimoire",
}

const REGIONAL_RANGED_ARMS: Dictionary = {
	"silverwoods": "rng_silverwoods_starbough_longbow",
	"copperanvil": "rng_copperanvil_geared_heavy_arbalest",
	"steppe": "rng_steppe_composite_horse_bow",
	"blacksail": "rng_blacksail_flintlock_boarding_blunderbuss",
	"drow": "rng_drow_hand_spider_crossbow",
	"ironthorn": "rng_ironthorn_barbed_frost_javelin",
}

const REGIONAL_POLEARM_WEAPONS: Dictionary = {
	"morningstar": "pol_morningstar_sunblade_halberd",
	"copperanvil": "pol_copperanvil_runic_forge_bardiche",
	"silverwoods": "pol_silverwoods_moonleaf_glaive",
	"blacksail": "pol_blacksail_boarding_harpoon_pike",
	"ironthorn": "pol_ironthorn_glacial_partisan_spear",
	"drow": "pol_drow_obsidian_trident_scourge",
}

const REGIONAL_AGILE_BLADES: Dictionary = {
	"morningstar": "bld_morningstar_gilded_parrying_dagger",
	"steppe": "bld_desert_curved_sun_scimitar",
	"silverwoods": "bld_silverwoods_twin_vine_leafblade",
	"blacksail": "bld_blacksail_basket_boarding_cutlass",
	"drow": "bld_drow_serpentine_venom_kris",
	"copperanvil": "bld_copperanvil_runic_masterwork_dirk",
}

const REGIONAL_HEAVY_GREATWEAPONS: Dictionary = {
	"morningstar": "hvy_morningstar_dawnbreaker_claymore",
	"copperanvil": "hvy_copperanvil_furnace_greatmaul",
	"ironthorn": "hvy_ironthorn_glacier_cleaver_greataxe",
	"steppe": "hvy_steppe_nomad_curved_nodachi_saber",
	"cinder": "hvy_cinder_obsidian_executioner_blade",
	"silverwoods": "hvy_silverwoods_heartwood_warstaff_maul",
}

const REGIONAL_OFFHAND_RELICS: Dictionary = {
	"morningstar": "off_morningstar_dawn_storm_lantern",
	"sunken_bell": "off_sunken_bell_plague_censer",
	"silver_spire": "off_silver_spire_astral_armillary_orb",
	"silverwoods": "off_emeraldbough_spirit_bloom_totem",
	"copperanvil": "off_copperanvil_deepdelve_miners_lamp",
	"drow": "off_drow_abyssal_soul_chalice",
}

const REGIONAL_EXOTIC_MARTIAL_WEAPONS: Dictionary = {
	"morningstar": "wpn_morningstar_sunburst_flail",
	"copperanvil": "wpn_copperanvil_runed_war_pick",
	"ironthorn": "wpn_ironthorn_spiked_morningstar",
	"silverwoods": "wpn_emerald_moonleaf_war_chakram",
	"sunspire": "wpn_sunspire_gilded_katar_blade",
	"deepwell": "wpn_deepwell_amethyst_runeblade",
}

const REGIONAL_WARHORNS_AND_STANDARDS: Dictionary = {
	"morningstar": "std_morningstar_sunburst_warhorn",
	"ironthorn": "std_ironthorn_frost_ram_warhorn",
	"copperanvil": "std_copperanvil_bronze_signal_trumpet",
	"silverwoods": "std_silverwoods_living_antler_standard",
	"sunspire": "std_sunspire_crescent_horse_tail_tugh",
	"greyharbor": "std_greyharbor_admiralty_ensign_pike",
}

const REGIONAL_SKIRMISHER_ARMS: Dictionary = {
	"ironthorn": "skm_ironthorn_frost_francisca_axe",
	"silverwoods": "skm_silverwoods_leafguard_sai_blade",
	"sunspire": "skm_sunspire_curved_jambiya_dagger",
	"copperanvil": "skm_copperanvil_runed_miners_hatchet",
	"greyharbor": "skm_greyharbor_boarding_parrying_dirk",
	"morningstar": "skm_morningstar_sunburst_main_gauche",
}

const REGIONAL_ELEMENTAL_GRIMOIRES: Dictionary = {
	"cinder_abyss": "grm_cinder_pyromancy_ember_codex",
	"frostpeak": "grm_frostpeak_cryomancy_rime_tome",
	"copperanvil": "grm_copperanvil_stormcall_coil_folio",
	"silverwoods": "grm_silverwoods_verdant_bloom_codex",
	"underdark": "grm_drow_umbral_eclipse_grimoire",
	"silver_spire": "grm_silver_spire_astral_starchart_folio",
}

const REGIONAL_LONGSWORDS_AND_BLADES: Dictionary = {
	"morningstar": "swd_morningstar_dawnbreaker_arming_sword",
	"ironthorn": "swd_ironthorn_frostbite_broadsword",
	"copperanvil": "swd_copperanvil_runed_shortsword_gladius",
	"sunspire": "swd_sunspire_crescent_shamshir_saber",
	"silverwoods": "swd_silverwoods_moonleaf_estoc_rapier",
	"greyharbor": "swd_greyharbor_admiral_basket_cutlass",
}

const REGIONAL_MACES_AND_WARHAMMERS: Dictionary = {
	"morningstar": "mce_morningstar_sunburst_flanged_mace",
	"ironthorn": "mce_ironthorn_glacier_spiked_morningstar",
	"copperanvil": "mce_copperanvil_runed_forge_warhammer",
	"sunspire": "mce_sunspire_solar_lotus_scepter",
	"silverwoods": "mce_silverwoods_ironwood_druid_shillelagh",
	"greyharbor": "mce_greyharbor_boarding_belaying_maul",
}
const GENERATOR_VERSION: int = 1
const DEFAULT_WORLD_SEED: int = 20261222
const MAX_SAFE_SEED_INT: int = 9007199254740991

const CHANCELLOR_SURCOAT_ID: String = "c3_ms_garment_suncrest_chancellor_surcoat"
const FORBIDDEN_GENERAL_GARMENT_IDS: Array[String] = [
	"c3_ms_garment_suncrest_chancellor_surcoat",
]
const FORBIDDEN_GENERAL_OUTFIT_IDS: Array[String] = [
	"morningstar_chancellor_regalia",
]

const PROTECTED_BODY_MASK_REGIONS: Array[String] = [
	"HEAD",
	"NECK",
	"HAND_L",
	"HAND_R",
]

const CULLABLE_BODY_MASK_REGIONS: Array[String] = [
	"CHEST",
	"BACK",
	"ABDOMEN",
	"PELVIS",
	"UPPER_ARM_L",
	"UPPER_ARM_R",
	"FOREARM_L",
	"FOREARM_R",
	"THIGH_L",
	"THIGH_R",
	"SHIN_L",
	"SHIN_R",
	"FOOT_L",
	"FOOT_R",
]

const LAYER_DEFAULT_CLEARANCE_M: Dictionary = {
	1: 0.012,
	2: 0.020,
	3: 0.034,
	4: 0.056,
}

const LAYER_CLEARANCE_BOUNDS_M: Dictionary = {
	1: [0.008, 0.015],
	2: [0.018, 0.030],
	3: [0.032, 0.050],
	4: [0.052, 0.090],
}

## Named story NPC pins preserve canonical identity, race, role, and signature items.
const NAMED_NPC_STORY_PINS: Dictionary = {
	"npc_blacksmith_bren": {
		"is_named_npc": true,
		"story_role": "blacksmith",
		"sex": "male",
		"age_cohort": "middle_aged",
		"culture_id": "copperanvil",
		"pool_role": "smith",
		"race_id": "c2_rc_race_copperanvil_shield_dwarf",
		"outfit_id": "freeport_smith_runesmith_coat",
		"dye_palette_id": "copperanvil_forge_amber",
		"face_preset_id": "dwarf_broad_01",
		"hairstyle_id": "hair_tied_forge_04",
		"beard_id": "beard_dwarf_double_braid",
		"pinned_garments": [
			{
				"garment_id": "c3_ca_garment_runesmith_leather_apron_coat",
				"host_slot": "upper_outfit",
				"mount_slots": ["outer_top"],
				"layer": 2,
			},
		],
		"pinned_weapons": [
			{
				"item_id": "c2_wep_copperanvil_runic_warhammer",
				"weapon_slot": "main_hand",
				"socket_id": "grip.R",
			},
		],
	},
	"npc_mill_overseer_tomas": {
		"is_named_npc": true,
		"story_role": "mill_overseer",
		"sex": "male",
		"age_cohort": "adult",
		"culture_id": "freeport",
		"pool_role": "smith",
		"race_id": "c2_rc_race_clockwork_rock_gnome",
		"outfit_id": "freeport_smith_riveted_forgecoat",
		"dye_palette_id": "clockwork_brass_umber",
		"face_preset_id": "face_narrow_scholar_11",
		"hairstyle_id": "hair_short_curl_03",
		"beard_id": "beard_neat_trimmed",
		"pinned_garments": [
			{
				"garment_id": "c2_ward_upper_copperanvil_riveted_forgecoat",
				"host_slot": "upper_outfit",
				"mount_slots": ["outer_top"],
				"layer": 2,
			},
			{
				"garment_id": "c2_ward_face_clockwork_brass_monocle",
				"host_slot": "face_accessory",
				"mount_slots": ["eyes"],
				"layer": 3,
			},
		],
		"pinned_weapons": [],
	},
	"npc_harbor_merchant_selene": {
		"is_named_npc": true,
		"story_role": "harbor_merchant",
		"sex": "female",
		"age_cohort": "adult",
		"culture_id": "freeport",
		"pool_role": "harbor",
		"race_id": "c2_rc_race_rivervale_lightfoot_halfling",
		"outfit_id": "freeport_harbor_captain",
		"dye_palette_id": "freeport_gilded_teal",
		"face_preset_id": "face_heart_youthful_09",
		"hairstyle_id": "c7_cloth_hair_wavy_flowing_locks",
		"beard_id": "",
		"pinned_garments": [
			{
				"garment_id": "c3_gh_garment_corsair_admiral_sea_coat",
				"host_slot": "upper_outfit",
				"mount_slots": ["outer_top"],
				"layer": 2,
			},
		],
		"pinned_weapons": [],
	},
	"npc_guild_master_aldric": {
		"is_named_npc": true,
		"story_role": "guild_master",
		"sex": "male",
		"age_cohort": "middle_aged",
		"culture_id": "morningstar",
		"pool_role": "chancellor",
		"race_id": "c2_rc_race_morningstar_human",
		"outfit_id": "morningstar_chancellor_regalia",
		"dye_palette_id": "morningstar_cobalt",
		"face_preset_id": "face_aquiline_noble_08",
		"hairstyle_id": "hair_swept_merchant_02",
		"beard_id": "beard_neat_trimmed",
		"pinned_garments": [
			{
				"garment_id": "c3_ms_garment_suncrest_chancellor_surcoat",
				"host_slot": "upper_outfit",
				"mount_slots": ["outer_top"],
				"layer": 2,
			},
		],
		"pinned_weapons": [],
	},
	"npc_guard_harbor_01": {
		"is_named_npc": true,
		"story_role": "town_guard",
		"sex": "male",
		"age_cohort": "adult",
		"culture_id": "freeport",
		"pool_role": "guard",
		"race_id": "c2_rc_race_ironthorn_half_orc",
		"outfit_id": "freeport_guard_watch_doublet",
		"dye_palette_id": "freeport_harbor_navy",
		"face_preset_id": "orc_tusked_01",
		"hairstyle_id": "hair_close_crop_05",
		"beard_id": "beard_weathered_short",
		"pinned_garments": [
			{
				"garment_id": "c2_ward_cloak_morningstar_heraldic_halfcape",
				"host_slot": "cloak_backpiece",
				"mount_slots": ["cape"],
				"layer": 4,
			},
		],
		"pinned_weapons": [],
	},
	"npc_guard_market_02": {
		"is_named_npc": true,
		"story_role": "town_guard",
		"sex": "female",
		"age_cohort": "young_adult",
		"culture_id": "freeport",
		"pool_role": "guard",
		"race_id": "c2_rc_race_dawn_aasimar",
		"outfit_id": "freeport_guard_watch_capelet",
		"dye_palette_id": "morningstar_cobalt",
		"face_preset_id": "face_high_cheek_03",
		"hairstyle_id": "c6_rc_hair_high_ponytail",
		"beard_id": "",
		"pinned_garments": [
			{
				"garment_id": "c2_ward_cloak_morningstar_heraldic_halfcape",
				"host_slot": "cloak_backpiece",
				"mount_slots": ["cape"],
				"layer": 4,
			},
		],
		"pinned_weapons": [],
	},
	"npc_guard_citadel_03": {
		"is_named_npc": true,
		"story_role": "town_guard",
		"sex": "male",
		"age_cohort": "adult",
		"culture_id": "freeport",
		"pool_role": "guard",
		"race_id": "c2_rc_race_morningstar_human",
		"outfit_id": "freeport_guard_iron_pauldron",
		"dye_palette_id": "ironthorn_frost_charcoal",
		"face_preset_id": "face_square_jaw_02",
		"hairstyle_id": "c6_rc_hair_sidepart_fringe",
		"beard_id": "beard_short_stubble",
		"pinned_garments": [
			{
				"garment_id": "c2_ward_cloak_morningstar_heraldic_halfcape",
				"host_slot": "cloak_backpiece",
				"mount_slots": ["cape"],
				"layer": 4,
			},
		],
		"pinned_weapons": [],
	},
}

const VALID_PUPIL_STYLES: Array[String] = [
	"round",
	"vertical_slit",
	"horizontal_rect",
	"glowing_core",
]

const CANONICAL_STYLE_ID: String = "teardown_v7_option3"
const DEFAULT_FACE_STYLE: String = "v7_option3"
const VALID_FACE_STYLES: Array[String] = [
	"v7_option3",
]

var _subsystem_hub: Node = null
var _world_seed: int = DEFAULT_WORLD_SEED
var _default_face_style: String = DEFAULT_FACE_STYLE
var _catalogs_loaded: bool = false
var _cosmetics_v7: CosmeticsV7 = CosmeticsV7.new()

var _outfit_defs_by_id: Dictionary = {}
var _cultural_base_slots: Dictionary = {}
var _cultural_pools: Array = []
var _accessory_pools: Dictionary = {}
var _steppe_outfits: Dictionary = {}
var _steppe_wearables: Dictionary = {}
var _skin_palettes: Array = []
var _hair_palettes: Array = []
var _iris_palettes: Array = []
var _brow_palettes: Array = []
var _dye_palettes_by_id: Dictionary = {}
var _face_presets: Array = []
var _eye_shapes: Array = []
var _nose_styles: Array = []
var _mouth_styles: Array = []
var _face_accessories_3d: Array = []
var _ear_horns: Dictionary = {}
var _hairstyles: Array = []
var _eyebrows: Array = []
var _beards: Array = []
var _surface_marks: Array = []
var _race_profiles_by_id: Dictionary = {}
var _demographic_rules: Dictionary = {}
var _v7_preset_index: Dictionary = {}
var _v7_presets_by_pool: Dictionary = {}

var _registered_hub_garments: Dictionary = {}
var _identities: Dictionary = {} # npc_id -> identity Dictionary
var _outfits := Outfit.new()
var _actors: Dictionary = {} # npc_id -> presentation state Dictionary
var _cmd_seq: int = 0


func configure(world_seed: int = DEFAULT_WORLD_SEED, subsystem_hub: Node = null) -> void:
	set_world_seed(world_seed if world_seed > 0 else DEFAULT_WORLD_SEED)
	_ensure_catalogs_loaded()
	if subsystem_hub != null:
		bind_subsystem_hub(subsystem_hub, false)


func set_world_seed(world_seed: int) -> void:
	if world_seed > 0 and world_seed != _world_seed:
		_outfits.clear()
		_identities.clear()
		_world_seed = world_seed


func set_default_face_style(style_id: String) -> bool:
	var clean: String = style_id.strip_edges().to_lower()
	if not VALID_FACE_STYLES.has(clean):
		return false
	if _default_face_style != clean:
		_default_face_style = clean
		_identities.clear()
	return true


func get_default_face_style() -> String:
	return _default_face_style


func export_npc_outfits() -> Dictionary:
	return _outfits.snapshot(_world_seed)


func restore_npc_outfits(data: Dictionary) -> bool:
	if not _outfits.restore(data, _world_seed):
		return false
	_identities.clear()
	return true


func restore_npc_dye(npc_id: String, identity: Dictionary) -> bool:
	var actor: Dictionary = _actors.get(npc_id, {})
	if actor.is_empty() or not is_instance_valid(actor.avatar_rig) or not is_instance_valid(actor.wearable_fitter):
		return false
	# A dye edit doesn't change any equipment lease. Re-registering the actor
	# here would reset the Rust loadout and issue inventory grants a second time.
	actor.identity = identity
	actor.palette_overrides = identity.palette_overrides.duplicate(true)
	actor.avatar_rig.set_palette_overrides(actor.palette_overrides, false)
	actor["restored_dyes"] = {
		"primary_dye": identity.dye_palette.fabricPrimary,
		"secondary_dye": identity.dye_palette.fabricTrim,
	}
	_refresh_actor_metadata(actor)
	return true


func get_world_seed() -> int:
	return _world_seed


func get_subsystem_hub() -> Node:
	return _subsystem_hub


func bind_subsystem_hub(subsystem_hub: Node, sync_existing_actors: bool = true) -> Dictionary:
	if _subsystem_hub != subsystem_hub:
		_registered_hub_garments.clear()
	_subsystem_hub = subsystem_hub
	var synced_count: int = 0
	var errors: Array[String] = []
	if sync_existing_actors and _is_hub_ready():
		for npc_id_raw: Variant in _actors.keys():
			var npc_id: String = str(npc_id_raw)
			var actor: Dictionary = _actors[npc_id] as Dictionary
			var res: Dictionary = _sync_actor_to_hub(actor)
			if bool(res.get("ok", false)):
				synced_count += 1
			else:
				errors.append("%s:%s" % [npc_id, str(res.get("error", "sync_failed"))])
	return {
		"ok": errors.is_empty(),
		"hub_bound": _is_hub_ready(),
		"synced_actors": synced_count,
		"errors": errors,
	}


func get_resolved_identity(npc_id: String) -> Dictionary:
	if not _identities.has(npc_id):
		return {}
	return (_identities[npc_id] as Dictionary).duplicate(true)


func get_npc_presentation(npc_id: String) -> Dictionary:
	if not _actors.has(npc_id):
		return {}
	return _actors[npc_id] as Dictionary


func get_npc_loadout_summary(npc_id: String) -> Dictionary:
	if not _actors.has(npc_id):
		return {"ok": false, "reason": "unknown_npc", "npc_id": npc_id}
	var actor: Dictionary = _actors[npc_id] as Dictionary
	var identity: Dictionary = actor.get("identity", {}) as Dictionary
	var assembler: CharacterAssembler = actor.get("assembler", null) as CharacterAssembler
	var avatar_rig: AvatarRig = actor.get("avatar_rig", null) as AvatarRig
	var mounted_garments: Array[String] = []
	var authored_garments: Array[String] = []
	var mounted_records: Dictionary = {}
	var masked_refcounts: Dictionary = {}
	var assembly_snapshot: Dictionary = {}
	if assembler != null and is_instance_valid(assembler):
		assembly_snapshot = assembler.get_assembly_snapshot()
		mounted_records = assembler.get_mounted_records()
		masked_refcounts = assembler.get_body_mask_refcounts()
		for inst_id_raw: Variant in mounted_records.keys():
			var rec: Dictionary = mounted_records[inst_id_raw] as Dictionary
			mounted_garments.append(str(rec.get("item_id", rec.get("garment_id", ""))))
			if rec.has("r6_wardrobe"):
				authored_garments.append(mounted_garments.back())

	var hub_view: Dictionary = {}
	if _is_hub_ready():
		var hv: Variant = _subsystem_hub.call("get_character_appearance", npc_id)
		if hv is Dictionary and bool((hv as Dictionary).get("ok", false)):
			hub_view = hv as Dictionary

	var hair_state: Dictionary = avatar_rig.get_hair_coexistence_state() if (avatar_rig != null and is_instance_valid(avatar_rig)) else {}
	var palette_channels: Dictionary = avatar_rig.get_palette_channels() if (avatar_rig != null and is_instance_valid(avatar_rig)) else {}

	return {
		"ok": true,
		"npc_id": npc_id,
		"is_named_npc": bool(identity.get("is_named_npc", false)),
		"culture_id": str(identity.get("culture_id", "")),
		"role": str(identity.get("role", "")),
		"sex": str(identity.get("sex", "male")),
		"age_cohort": str(identity.get("age_cohort", "adult")),
		"profession_id": str(identity.get("profession_id", "")),
		"stat_profile_id": str(identity.get("stat_profile_id", "")),
		"hostile_variant_id": str(identity.get("hostile_variant_id", "")),
		"outfit_id": str(identity.get("outfit_id", "")),
		"outfit_plan": str(identity.get("outfit_plan", "")),
		"dye_palette_id": str(identity.get("dye_palette_id", "")),
		"face_preset_id": str(identity.get("face_preset_id", "")),
		"eyebrow_id": str(identity.get("eyebrow_id", "")),
		"eye_shape_id": str(identity.get("eye_shape_id", "almond_neutral_01")),
		"nose_style_id": str(identity.get("nose_style_id", "straight_classic_01")),
		"mouth_style_id": str(identity.get("mouth_style_id", "balanced_neutral_01")),
		"lip_palette_id": str(identity.get("lip_palette_id", "natural_warm")),
		"beard_id": str(identity.get("beard_id", "")),
		"face_accessory_3d_id": str(identity.get("face_accessory_3d_id", "")),
		"ear_horn_attachment_id": str(identity.get("ear_horn_attachment_id", "")),
		"hairstyle_id": str(identity.get("hairstyle_id", "")),
		"height_scale": float(identity.get("height_scale", 1.0)),
		"head_scale_mul": float(identity.get("head_scale_mul", 1.0)),
		"posture_stoop_deg": float(identity.get("posture_stoop_deg", 0.0)),
		"height_cm": int(identity.get("height_cm", 176)),
		"visual_signature": str(actor.get("visual_signature", identity.get("visual_signature", ""))),
		"has_chancellor_surcoat": mounted_garments.has(CHANCELLOR_SURCOAT_ID),
		"mounted_garment_ids": mounted_garments,
		"authored_garment_ids": authored_garments,
		"mounted_count": mounted_garments.size(),
		"mounted_weapons": (actor.get("mounted_weapons", {}) as Dictionary).duplicate(true),
		"pinned_signature_items": (identity.get("pinned_signature_items", []) as Array).duplicate(true),
		"masked_zone_refcount": masked_refcounts,
		"hair_state": hair_state,
		"palette_channels": palette_channels,
		"item_durability": (actor.get("item_durability", {}) as Dictionary).duplicate(true),
		"broken_items": (actor.get("broken_items", {}) as Dictionary).duplicate(true),
		"damaged_slots": (actor.get("damaged_slots", {}) as Dictionary).duplicate(true),
		"hub_synced": bool(actor.get("hub_synced", false)),
		"hub_loadout_revision": int(actor.get("hub_loadout_revision", 0)),
		"hub_worn_item_count": int(hub_view.get("worn_item_count", -1)),
		"hub_appearance_revision": int(hub_view.get("appearance_revision", -1)),
		"assembly_revision": int(assembly_snapshot.get("revision", 0)),
		"mount_errors": (actor.get("mount_errors", []) as Array).duplicate(),
	}


func get_crowd_diversity_report(exclude_named_from_surcoat_check: bool = true) -> Dictionary:
	var total_actors: int = _actors.size()
	var general_count: int = 0
	var named_count: int = 0
	var general_chancellor_surcoat_count: int = 0
	var unique_signatures: Dictionary = {}
	var unique_faces: Dictionary = {}
	var unique_eye_shapes: Dictionary = {}
	var unique_nose_styles: Dictionary = {}
	var unique_mouth_styles: Dictionary = {}
	var unique_face_accessories: Dictionary = {}
	var unique_hairs: Dictionary = {}
	var unique_heights: Dictionary = {}
	var unique_dyes: Dictionary = {}
	var unique_outfits: Dictionary = {}
	var unique_skins: Dictionary = {}
	var steppe_plan_a_count: int = 0
	var steppe_plan_b_count: int = 0
	var by_culture: Dictionary = {}
	var by_sex: Dictionary = {}
	var by_age_cohort: Dictionary = {}

	for npc_id_raw: Variant in _actors.keys():
		var npc_id: String = str(npc_id_raw)
		var summary: Dictionary = get_npc_loadout_summary(npc_id)
		var actor: Dictionary = _actors[npc_id] as Dictionary
		var identity: Dictionary = actor.get("identity", {}) as Dictionary
		var is_named: bool = bool(identity.get("is_named_npc", false))
		if is_named:
			named_count += 1
		else:
			general_count += 1
		if bool(summary.get("has_chancellor_surcoat", false)):
			if (not exclude_named_from_surcoat_check) or (not is_named):
				general_chancellor_surcoat_count += 1
		unique_signatures[str(summary.get("visual_signature", ""))] = true
		unique_faces[str(identity.get("face_preset_id", ""))] = true
		unique_eye_shapes[str(identity.get("eye_shape_id", "almond_neutral_01"))] = true
		unique_nose_styles[str(identity.get("nose_style_id", "straight_classic_01"))] = true
		unique_mouth_styles[str(identity.get("mouth_style_id", "balanced_neutral_01"))] = true
		var fa3d: String = str(identity.get("face_accessory_3d_id", ""))
		if not fa3d.is_empty():
			unique_face_accessories[fa3d] = true
		unique_hairs[str(identity.get("hairstyle_id", ""))] = true
		unique_heights[int(identity.get("height_cm", 176))] = true
		unique_dyes[str(identity.get("dye_palette_id", ""))] = true
		unique_outfits[str(identity.get("outfit_id", ""))] = true
		unique_skins[str(identity.get("skin_palette_id", ""))] = true
		var outfit_id: String = str(identity.get("outfit_id", ""))
		if outfit_id == "steppe_deel_a":
			steppe_plan_a_count += 1
		elif outfit_id == "steppe_falconer_b":
			steppe_plan_b_count += 1
		var cult: String = str(identity.get("culture_id", "freeport"))
		by_culture[cult] = int(by_culture.get(cult, 0)) + 1
		var sx: String = str(identity.get("sex", "male"))
		by_sex[sx] = int(by_sex.get(sx, 0)) + 1
		var ac: String = str(identity.get("age_cohort", "adult"))
		by_age_cohort[ac] = int(by_age_cohort.get(ac, 0)) + 1

	return {
		"total_actors": total_actors,
		"general_count": general_count,
		"named_count": named_count,
		"general_chancellor_surcoat_count": general_chancellor_surcoat_count,
		"unique_visual_signatures": unique_signatures.size(),
		"all_signatures_unique": unique_signatures.size() == total_actors,
		"unique_faces": unique_faces.size(),
		"unique_eye_shapes": unique_eye_shapes.size(),
		"unique_nose_styles": unique_nose_styles.size(),
		"unique_mouth_styles": unique_mouth_styles.size(),
		"unique_face_accessories": unique_face_accessories.size(),
		"unique_hairstyles": unique_hairs.size(),
		"unique_heights": unique_heights.size(),
		"unique_dye_palettes": unique_dyes.size(),
		"unique_outfits": unique_outfits.size(),
		"unique_skin_palettes": unique_skins.size(),
		"steppe_plan_a_count": steppe_plan_a_count,
		"steppe_plan_b_count": steppe_plan_b_count,
		"by_culture": by_culture,
		"by_sex": by_sex,
		"by_age_cohort": by_age_cohort,
	}


# ============================================================================
# Deterministic Identity & Settlement Crowd Resolution (Order-Invariant)
# ============================================================================

func resolve_settlement_identities(
	specs: Array,
	world_seed_override: int = -1
) -> Dictionary:
	_ensure_catalogs_loaded()
	var seed_val: int = world_seed_override if world_seed_override > 0 else _world_seed
	set_world_seed(seed_val)

	# Canonical sort by stable_npc_id guarantees strict order invariance across any input permutation.
	var sorted_specs: Array[Dictionary] = []
	for s_raw: Variant in specs:
		if s_raw is Dictionary:
			sorted_specs.append((s_raw as Dictionary).duplicate(true))
	sorted_specs.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return _extract_stable_id(a) < _extract_stable_id(b)
	)

	var out: Dictionary = {}
	var used_signatures: Dictionary = {}
	var used_face_outfit_dye: Dictionary = {}
	var used_outfit_dye: Dictionary = {}
	for spec: Dictionary in sorted_specs:
		var npc_id: String = _extract_stable_id(spec)
		var chosen: Dictionary = {}
		var saved := _outfits.get_choice(npc_id)
		# A previously assigned NPC keeps its candidate, even if the roster or
		# available garment set has since changed.
		var first: int = saved.get("candidate_index", 0)
		for cand_idx: int in range(first, 32):
			var candidate: Dictionary = resolve_npc_identity(spec, seed_val, cand_idx)
			var sig: String = str(candidate.get("visual_signature", ""))
			var combo_key: String = "%s|%s|%s|%s" % [
				str(candidate.get("face_preset_id", "")),
				str(candidate.get("hairstyle_id", "")),
				str(candidate.get("outfit_id", "")),
				str(candidate.get("dye_palette_id", "")),
			]
			var outfit_dye_key: String = "%s|%s|%s" % [
				str(candidate.get("culture_id", "")),
				str(candidate.get("outfit_id", "")),
				str(candidate.get("dye_palette_id", "")),
			]
			var distinct_ok: bool = (not used_signatures.has(sig)) and (cand_idx >= 16 or not used_face_outfit_dye.has(combo_key)) and (cand_idx >= 10 or not used_outfit_dye.has(outfit_dye_key))
			if not saved.is_empty() or distinct_ok:
				chosen = candidate
				used_signatures[sig] = true
				used_face_outfit_dye[combo_key] = true
				used_outfit_dye[outfit_dye_key] = true
				break
		if chosen.is_empty():
			chosen = resolve_npc_identity(spec, seed_val, 0)
			used_signatures[str(chosen.get("visual_signature", ""))] = true
		out[npc_id] = chosen
		_identities[npc_id] = chosen
		_outfits.remember(chosen)
	return out


func resolve_npc_identity(
	spec: Dictionary,
	world_seed_override: int = -1,
	candidate_index: int = 0
) -> Dictionary:
	_ensure_catalogs_loaded()
	var seed_val: int = world_seed_override if world_seed_override > 0 else _world_seed
	var stable_id: String = _extract_stable_id(spec)
	var saved := _outfits.get_choice(stable_id) if seed_val == _world_seed else {}
	if not saved.is_empty():
		candidate_index = saved.candidate_index
	var actor_slug: String = _sanitize_slug(stable_id, "npc_actor")

	var story_pin: Dictionary = {}
	var is_named: bool = bool(spec.get("is_named_npc", false))
	var story_pin_id: String = ""
	if NAMED_NPC_STORY_PINS.has(stable_id):
		story_pin = (NAMED_NPC_STORY_PINS[stable_id] as Dictionary).duplicate(true)
		is_named = true
		story_pin_id = stable_id
	elif spec.has("plot_override") and spec["plot_override"] is Dictionary:
		story_pin = (spec["plot_override"] as Dictionary).duplicate(true)
		is_named = true
		story_pin_id = stable_id

	var district_id: String = str(spec.get("district", spec.get("district_id", ""))).strip_edges().to_lower()
	var raw_role: String = str(spec.get("role", story_pin.get("story_role", "civilian"))).strip_edges().to_lower()
	var culture_id: String = str(spec.get("culture_id", story_pin.get("culture_id", ""))).strip_edges().to_lower()
	culture_id = saved.get("culture_id", culture_id)
	if culture_id.is_empty():
		culture_id = _infer_culture_from_context(district_id, raw_role, str(spec.get("entry_id", "")))
	var pool_role: String = str(story_pin.get("pool_role", "")).strip_edges().to_lower()
	if pool_role.is_empty():
		pool_role = _normalize_pool_role(raw_role, culture_id, is_named)

	var pool: Dictionary = _resolve_cultural_pool(culture_id, pool_role, is_named)
	var faction_id: String = str(pool.get("factionId", "kingdom_greyharbor_south"))
	var uniform_policy: String = str(pool.get("uniformPolicy", "none"))

	var master_key: String = "wp_ac28:v%d|ws=%d|npc=%s|cand=%d" % [
		GENERATOR_VERSION,
		seed_val,
		stable_id,
		candidate_index,
	]
	var appearance_seed: int = _hash_safe_int(master_key)

	# 1. Race & body profile resolution
	var race_id: String = str(story_pin.get("race_id", "")).strip_edges()
	race_id = saved.get("race_id", race_id)
	if race_id.is_empty():
		var spec_entry: String = str(spec.get("race_id", spec.get("entry_id", ""))).strip_edges()
		if _race_profiles_by_id.has(spec_entry) and (is_named or bool(spec.get("pin_race", false))):
			race_id = spec_entry
	if race_id.is_empty():
		var race_weights: Array = pool.get("raceWeights", []) as Array
		if not race_weights.is_empty():
			var picked_race: Dictionary = _pick_weighted_dict(race_weights, "weight", "%s|race" % master_key)
			race_id = str(picked_race.get("raceId", "c2_rc_race_morningstar_human"))
		else:
			race_id = "c2_rc_race_steppe_nomad_human" if culture_id == "steppe_nomad" else "c2_rc_race_morningstar_human"
	if not _race_profiles_by_id.has(race_id):
		race_id = "c2_rc_race_steppe_nomad_human" if culture_id == "steppe_nomad" else "c2_rc_race_morningstar_human"

	var race_prof: Dictionary = _race_profiles_by_id.get(race_id, {}) as Dictionary
	var parent_race_id: String = str(race_prof.get("parentRaceId", "human"))
	var rig_profile_id: String = str(race_prof.get("rigProfileId", "human_morningstar"))
	var traits: Array = race_prof.get("anatomicalTraits", []) as Array
	var ref_body: Dictionary = race_prof.get("referenceBodyM", {}) as Dictionary
	var base_stature_m: float = float(ref_body.get("stature", 1.76))

	var morph_bounds: Dictionary = race_prof.get("morphBounds", {}) as Dictionary
	var def_body: Dictionary = race_prof.get("defaultBodyProfile", {}) as Dictionary
	var h_range: Array = morph_bounds.get("heightPermilleRange", [880, 1140]) as Array
	var s_range: Array = morph_bounds.get("shoulderPermilleRange", [880, 1160]) as Array
	var w_range: Array = morph_bounds.get("waistPermilleRange", [860, 1160]) as Array
	var hip_range: Array = morph_bounds.get("hipPermilleRange", [860, 1160]) as Array
	var m_range: Array = morph_bounds.get("musclePermilleRange", [850, 1200]) as Array

	# 1b. Multi-dimensional sex x age_cohort resolution from SSOT npc_demographic_rules.v1.json
	var settlement_archetype: String = _resolve_settlement_archetype(
		str(spec.get("settlement_archetype", spec.get("archetype", "")))
	)
	var arch_cfg: Dictionary = (_demographic_rules.get("settlement_archetypes", {}) as Dictionary).get(settlement_archetype, {}) as Dictionary
	var sex_rules_map: Dictionary = _demographic_rules.get("sex_rules", {}) as Dictionary
	var age_cohorts_map: Dictionary = _demographic_rules.get("age_cohorts", {}) as Dictionary

	var req_sex: String = str(story_pin.get("sex", story_pin.get("gender", spec.get("sex", spec.get("gender", ""))))).strip_edges().to_lower()
	var sex: String = req_sex if sex_rules_map.has(req_sex) else _pick_demographic_ratio_key(
		_demographic_rules.get("sexOrder", ["male", "female"]) as Array,
		arch_cfg.get("sex_ratios", {"male": 0.5, "female": 0.5}) as Dictionary,
		"%s|demo|sex" % master_key,
		"male"
	)
	var req_cohort: String = str(story_pin.get("age_cohort", spec.get("age_cohort", spec.get("ageCohort", "")))).strip_edges().to_lower()
	var age_cohort: String = ""
	if age_cohorts_map.has(req_cohort):
		age_cohort = req_cohort
	else:
		var cohort_ratios: Dictionary = (arch_cfg.get("age_cohort_ratios", {"adult": 1.0}) as Dictionary).duplicate()
		var child_blocked_roles: Array = (age_cohorts_map.get("child", {}) as Dictionary).get("blocked_roles", []) as Array
		if is_named or child_blocked_roles.has(raw_role) or child_blocked_roles.has(pool_role):
			cohort_ratios.erase("child")
		age_cohort = _pick_demographic_ratio_key(
			_demographic_rules.get("ageCohortOrder", ["child", "young_adult", "adult", "middle_aged", "elder"]) as Array,
			cohort_ratios,
			"%s|demo|age_cohort" % master_key,
			"adult"
		)
	var sex_rule: Dictionary = sex_rules_map.get(sex, {}) as Dictionary
	var cohort_rule: Dictionary = age_cohorts_map.get(age_cohort, {}) as Dictionary
	var cohort_h_range: Array = cohort_rule.get("height_permille_range", [960, 1060]) as Array
	var ch_min: int = int(cohort_h_range[0]) if cohort_h_range.size() >= 2 else 960
	var ch_max: int = int(cohort_h_range[1]) if cohort_h_range.size() >= 2 else 1060
	var height_permille: int = 0
	if spec.has("height_permille"):
		height_permille = clampi(int(spec.get("height_permille", 1000)), ch_min, ch_max)
	else:
		var h_min: int = ch_min
		var h_max: int = ch_max
		if age_cohort != "child" and h_range.size() >= 2:
			h_min = clampi(ch_min, mini(ch_min, int(h_range[0])), int(h_range[1]))
			h_max = clampi(ch_max, h_min, int(h_range[1]))
		height_permille = _hash_range_int("%s|body|height" % master_key, h_min, h_max)
	var head_scale_mul: float = float(cohort_rule.get("head_scale_mul", 1.0))
	var posture_stoop_deg: float = float(cohort_rule.get("posture_stoop_deg", 0.0))

	# Keep torso/limb morphs inside anatomically verified clearance envelopes across all 17 races
	# so synthesized reference-cage shells never self-intersect armpits, collars, or inner calves.
	var shoulder_permille: int = _hash_range_int(
		"%s|body|shoulder" % master_key,
		clampi(int(s_range[0]) if s_range.size() >= 2 else 950, 950, 1040),
		clampi(int(s_range[1]) if s_range.size() >= 2 else 1060, 980, 1065)
	)
	var waist_permille: int = _hash_range_int(
		"%s|body|waist" % master_key,
		clampi(int(w_range[0]) if w_range.size() >= 2 else 920, 920, 1000),
		mini(clampi(int(w_range[1]) if w_range.size() >= 2 else 1030, 950, 1030), shoulder_permille)
	)
	var hip_permille: int = _hash_range_int(
		"%s|body|hip" % master_key,
		clampi(int(hip_range[0]) if hip_range.size() >= 2 else 940, 940, 1010),
		clampi(int(hip_range[1]) if hip_range.size() >= 2 else 1040, 970, 1040)
	)
	var muscle_permille: int = _hash_range_int(
		"%s|body|muscle" % master_key,
		clampi(int(m_range[0]) if m_range.size() >= 2 else 940, 940, 1020),
		clampi(int(m_range[1]) if m_range.size() >= 2 else 1060, 980, 1060)
	)
	var height_scale: float = clampf(float(height_permille) / 1000.0, 0.58, 1.14)
	var recipe_h_floor: int = 920 if base_stature_m < 1.50 else 900
	var recipe_height_permille: int = clampi(height_permille, recipe_h_floor, 1140)
	var recipe_height_scale: float = clampf(float(recipe_height_permille) / 1000.0, float(recipe_h_floor) / 1000.0, 1.14)
	var height_cm: int = clampi(int(round(base_stature_m * 100.0 * height_scale)), 60, 260)
	var recipe_height_cm: int = clampi(int(round(base_stature_m * 100.0 * recipe_height_scale)), 80, 260)
	var body_archetype: String = "petite" if height_permille <= 940 else ("stout" if (height_permille >= 1065 or shoulder_permille >= 1090) else "standard")

	# Reserved future-ready profession, stat, and hostile variant slots
	var profession_overlays: Dictionary = _demographic_rules.get("profession_overlays", {}) as Dictionary
	var profession_id: String = str(spec.get("profession_id", spec.get("professionId", "youth" if age_cohort == "child" else raw_role))).strip_edges()
	var stat_profile_id: String = str(spec.get("stat_profile_id", spec.get("statProfileId", ""))).strip_edges()
	if stat_profile_id.is_empty() and profession_overlays.has(profession_id) and profession_overlays[profession_id] is Dictionary:
		stat_profile_id = str((profession_overlays[profession_id] as Dictionary).get("stat_profile_id", "")).strip_edges()
	var hostile_variant_id: String = str(spec.get("hostile_variant_id", spec.get("hostileVariantId", ""))).strip_edges()
	if age_cohort == "child":
		hostile_variant_id = ""

	# 2. Face, hair, brow, beard & surface mark resolution (strictly cohort & sex validated!)
	var blocked_faces: Array = cohort_rule.get("blocked_face_preset_ids", []) as Array
	var pref_faces: Array = cohort_rule.get("preferred_face_preset_ids", []) as Array
	var face_preset_id: String = str(story_pin.get("face_preset_id", spec.get("face_preset_id", ""))).strip_edges()
	if not is_named and (face_preset_id.is_empty() or blocked_faces.has(face_preset_id)):
		face_preset_id = ""
	if face_preset_id.is_empty():
		var eligible_faces: Array = []
		for f_raw: Variant in _filter_by_parent_race(_face_presets, parent_race_id):
			var fd: Dictionary = (f_raw as Dictionary).duplicate()
			var fid: String = str(fd.get("id", ""))
			if fid.is_empty() or blocked_faces.has(fid):
				continue
			var fw: int = maxi(1, int(fd.get("weight", 10)))
			if pref_faces.has(fid):
				fw *= 2
			fd["_eff_w"] = fw
			eligible_faces.append(fd)
		if eligible_faces.is_empty():
			eligible_faces = _filter_by_parent_race(_face_presets, parent_race_id)
			var picked_fb_face: Dictionary = _pick_weighted_dict(eligible_faces, "weight", "%s|face|preset" % master_key)
			face_preset_id = str(picked_fb_face.get("id", "face_oval_balanced_01"))
		else:
			var picked_face: Dictionary = _pick_weighted_dict(eligible_faces, "_eff_w", "%s|face|preset" % master_key)
			face_preset_id = str(picked_face.get("id", "face_oval_balanced_01"))

	var blocked_cohort_hairs: Array = cohort_rule.get("blocked_hairstyle_ids", []) as Array
	var blocked_sex_hairs: Array = sex_rule.get("blocked_hairstyle_ids", []) as Array
	var pref_cohort_hairs: Array = cohort_rule.get("preferred_hairstyle_ids", []) as Array
	var pref_sex_hairs: Array = sex_rule.get("preferred_hairstyle_ids", []) as Array
	var hairstyle_id: String = str(story_pin.get("hairstyle_id", spec.get("hairstyle_id", ""))).strip_edges()
	if not is_named and not hairstyle_id.is_empty():
		if blocked_cohort_hairs.has(hairstyle_id) or blocked_sex_hairs.has(hairstyle_id):
			hairstyle_id = ""
	if hairstyle_id.is_empty():
		var weighted_hairs: Array = []
		for h_raw: Variant in _hairstyles:
			if not (h_raw is Dictionary):
				continue
			var h: Dictionary = h_raw as Dictionary
			var hid: String = str(h.get("id", ""))
			if hid.is_empty() or blocked_cohort_hairs.has(hid) or blocked_sex_hairs.has(hid):
				continue
			var h_copy: Dictionary = h.duplicate()
			var tags: Array = h.get("cultureTags", []) as Array
			var w: int = maxi(1, int(h.get("weight", 10)))
			if tags.has(culture_id):
				w *= 3
			if pref_cohort_hairs.has(hid):
				w *= 3
			if pref_sex_hairs.has(hid):
				w *= 2
			h_copy["_eff_w"] = w
			weighted_hairs.append(h_copy)
		var fb_hair_map: Dictionary = cohort_rule.get("fallback_hairstyle_by_sex", {}) as Dictionary
		var fb_hair: String = str(fb_hair_map.get(sex, "short_crop_01"))
		if weighted_hairs.is_empty():
			hairstyle_id = fb_hair
		else:
			var picked_hair: Dictionary = _pick_weighted_dict(weighted_hairs, "_eff_w", "%s|hair|style" % master_key)
			hairstyle_id = str(picked_hair.get("id", fb_hair))

	var blocked_brows: Array = cohort_rule.get("blocked_eyebrow_ids", []) as Array
	var pref_brows: Array = cohort_rule.get("preferred_eyebrow_ids", []) as Array
	var eyebrow_id: String = str(story_pin.get("eyebrow_id", spec.get("eyebrow_id", ""))).strip_edges()
	if not is_named and (eyebrow_id.is_empty() or blocked_brows.has(eyebrow_id)):
		eyebrow_id = ""
	if eyebrow_id.is_empty():
		var weighted_brows: Array = []
		for br_raw: Variant in _eyebrows:
			if not (br_raw is Dictionary):
				continue
			var br: Dictionary = (br_raw as Dictionary).duplicate()
			var brid: String = str(br.get("id", ""))
			if brid.is_empty() or blocked_brows.has(brid):
				continue
			var bw: int = maxi(1, int(br.get("weight", 10)))
			if pref_brows.has(brid):
				bw *= 3
			br["_eff_w"] = bw
			weighted_brows.append(br)
		var picked_brow: Dictionary = _pick_weighted_dict(weighted_brows if not weighted_brows.is_empty() else _eyebrows, "_eff_w" if not weighted_brows.is_empty() else "weight", "%s|face|brow" % master_key)
		eyebrow_id = str(picked_brow.get("id", "brow_straight_02"))

	var beard_id: String = ""
	var cohort_allows_beard: bool = bool(cohort_rule.get("beard_allowed", true))
	var female_beard_races: Array = sex_rule.get("beard_allowed_parent_races", []) as Array
	var sex_allows_beard: bool = bool(sex_rule.get("beard_allowed", false))
	var beard_allowed_here: bool = cohort_allows_beard and sex_allows_beard
	var allowed_cohort_beards: Array = cohort_rule.get("allowed_beard_ids", []) as Array
	var pref_cohort_beards: Array = cohort_rule.get("preferred_beard_ids", []) as Array
	if story_pin.has("beard_id"):
		beard_id = str(story_pin.get("beard_id", "")).strip_edges()
	elif not beard_allowed_here:
		beard_id = ""
	elif spec.has("beard_id"):
		var req_beard: String = str(spec.get("beard_id", "")).strip_edges()
		if req_beard.is_empty() or req_beard == "none":
			beard_id = ""
		elif allowed_cohort_beards.is_empty() or allowed_cohort_beards.has(req_beard):
			beard_id = req_beard
		else:
			beard_id = str(allowed_cohort_beards[0])
	else:
		var b_prob: float = float(cohort_rule.get("beard_probability", 0.45))
		if parent_race_id == "dwarf":
			b_prob = maxf(b_prob, float(sex_rule.get("dwarven_beard_probability", 0.86)))
		elif parent_race_id == "elf":
			b_prob = minf(b_prob, float(sex_rule.get("elven_beard_probability", 0.05)))
		var b_roll: float = float(_hash_range_int("%s|hair|beard_prob" % master_key, 0, 999)) / 1000.0
		if b_roll < b_prob:
			var eligible_beards: Array = []
			for bd_raw: Variant in _filter_by_parent_race(_beards, parent_race_id):
				var bd: Dictionary = (bd_raw as Dictionary).duplicate()
				var b_val: Variant = bd.get("id", null)
				if b_val == null:
					continue
				var bid: String = str(b_val).strip_edges()
				if bid.is_empty():
					continue
				if not allowed_cohort_beards.is_empty() and not allowed_cohort_beards.has(bid):
					continue
				var bdw: int = maxi(1, int(bd.get("weight", 10)))
				if pref_cohort_beards.has(bid):
					bdw *= 3
				bd["_eff_w"] = bdw
				eligible_beards.append(bd)
			if not eligible_beards.is_empty():
				var picked_beard: Dictionary = _pick_weighted_dict(eligible_beards, "_eff_w", "%s|hair|beard" % master_key)
				beard_id = str(picked_beard.get("id", "")).strip_edges()
	# Fail-closed cohort & sex beard invariant (never allow child beard or female beard on generated town NPCs!)
	if not is_named and (not beard_allowed_here or (sex == "female" and not female_beard_races.has(parent_race_id))):
		beard_id = ""

	var blocked_marks: Array = cohort_rule.get("blocked_surface_mark_ids", []) as Array
	var eligible_marks: Array = []
	for sm_raw: Variant in _surface_marks:
		if not (sm_raw is Dictionary):
			continue
		var sm: Dictionary = sm_raw as Dictionary
		var sm_val: Variant = sm.get("id", null)
		var sm_s: String = str(sm_val).strip_edges() if sm_val != null else ""
		if not sm_s.is_empty() and blocked_marks.has(sm_s):
			continue
		eligible_marks.append(sm)
	var picked_mark: Dictionary = _pick_weighted_dict(eligible_marks if not eligible_marks.is_empty() else _surface_marks, "weight", "%s|face|mark" % master_key)
	var m_raw: Variant = picked_mark.get("id", null)
	var surface_mark_id: String = str(m_raw).strip_edges() if m_raw != null else ""

	var eye_shape_id: String = str(story_pin.get("eye_shape_id", spec.get("eye_shape_id", ""))).strip_edges()
	if eye_shape_id.is_empty():
		var picked_eye_shape: Dictionary = _pick_weighted_dict(_eye_shapes, "weight", "%s|face|eye_shape" % master_key)
		eye_shape_id = str(picked_eye_shape.get("id", "almond_neutral_01"))

	var blocked_noses: Array = cohort_rule.get("blocked_nose_style_ids", []) as Array
	var nose_style_id: String = str(story_pin.get("nose_style_id", spec.get("nose_style_id", ""))).strip_edges()
	if not is_named and (nose_style_id.is_empty() or blocked_noses.has(nose_style_id)):
		nose_style_id = ""
	if nose_style_id.is_empty():
		var eligible_noses: Array = []
		for ns_raw: Variant in _nose_styles:
			if ns_raw is Dictionary and not blocked_noses.has(str((ns_raw as Dictionary).get("id", ""))):
				eligible_noses.append(ns_raw)
		var picked_nose: Dictionary = _pick_weighted_dict(eligible_noses if not eligible_noses.is_empty() else _nose_styles, "weight", "%s|face|nose_style" % master_key)
		nose_style_id = str(picked_nose.get("id", "straight_classic_01"))

	var blocked_mouths: Array = cohort_rule.get("blocked_mouth_style_ids", []) as Array
	var mouth_style_id: String = str(story_pin.get("mouth_style_id", spec.get("mouth_style_id", ""))).strip_edges()
	if not is_named and (mouth_style_id.is_empty() or blocked_mouths.has(mouth_style_id)):
		mouth_style_id = ""
	if mouth_style_id.is_empty():
		var weighted_mouths: Array = []
		for ms_raw: Variant in _mouth_styles:
			if not (ms_raw is Dictionary):
				continue
			var ms_copy: Dictionary = (ms_raw as Dictionary).duplicate()
			var msid: String = str(ms_copy.get("id", ""))
			if blocked_mouths.has(msid):
				continue
			var mw: int = int(ms_copy.get("weight", 10))
			if msid == "fanged_orcish_05":
				mw = 28 if parent_race_id == "half_orc" else 2
			ms_copy["_eff_w"] = mw
			weighted_mouths.append(ms_copy)
		var picked_mouth: Dictionary = _pick_weighted_dict(weighted_mouths if not weighted_mouths.is_empty() else _mouth_styles, "_eff_w" if not weighted_mouths.is_empty() else "weight", "%s|face|mouth_style" % master_key)
		mouth_style_id = str(picked_mouth.get("id", "balanced_neutral_01"))

	var ear_horn_attachment_id: String = str(story_pin.get("ear_horn_attachment_id", "")).strip_edges()
	if ear_horn_attachment_id.is_empty():
		var def_ear_raw: Variant = race_prof.get("defaultEarHornAttachmentId", "human_default")
		ear_horn_attachment_id = str(def_ear_raw).strip_edges() if def_ear_raw != null else ""
		if race_id == "c2_rc_race_sporelight_myconid_kin":
			ear_horn_attachment_id = "myconid_spore_cap_01"
			if not story_pin.has("hairstyle_id"):
				hairstyle_id = "shaved_close_07" if (not blocked_cohort_hairs.has("shaved_close_07") and not blocked_sex_hairs.has("shaved_close_07")) else "short_crop_01"
		elif race_id == "c2_rc_race_ancient_dragonborn":
			var db_horns: Array = ["draconic_crest_horns_01", "dragonborn_crest_horns_02"]
			ear_horn_attachment_id = str(db_horns[_hash_range_int("%s|ear_horn" % master_key, 0, db_horns.size() - 1)])
		elif race_id == "c2_rc_race_astral_bladekin":
			var bk_ears: Array = ["elf_pointed_01", "bladekin_fin_ears_01"]
			ear_horn_attachment_id = str(bk_ears[_hash_range_int("%s|ear_horn" % master_key, 0, bk_ears.size() - 1)])
		elif race_id == "c2_rc_race_dawn_aasimar":
			var aa_opts: Array = ["human_default", "aasimar_halo_01"]
			ear_horn_attachment_id = str(aa_opts[_hash_range_int("%s|ear_horn" % master_key, 0, aa_opts.size() - 1)])
	if not ear_horn_attachment_id.is_empty() and not _ear_horns.is_empty() and not _ear_horns.has(ear_horn_attachment_id):
		ear_horn_attachment_id = "human_default"

	var blocked_face_acc: Array = cohort_rule.get("blocked_face_accessory_ids", []) as Array
	var face_accessory_3d_id: String = str(story_pin.get("face_accessory_3d_id", "")).strip_edges()
	if face_accessory_3d_id.is_empty() and not _face_accessories_3d.is_empty():
		var acc_roll: int = _hash_range_int("%s|face|acc3d_roll" % master_key, 0, 99)
		if acc_roll < (8 if age_cohort == "child" else 20):
			var eligible_acc: Array = []
			for fa_raw: Variant in _face_accessories_3d:
				if fa_raw is Dictionary and not blocked_face_acc.has(str((fa_raw as Dictionary).get("id", ""))):
					eligible_acc.append(fa_raw)
			if not eligible_acc.is_empty():
				var picked_acc3d: Dictionary = _pick_weighted_dict(eligible_acc, "weight", "%s|face|acc3d" % master_key)
				face_accessory_3d_id = str(picked_acc3d.get("id", "")).strip_edges()

	# 3. Skin, hair, iris & brow palettes (cohort-aware child clarity & elder silver hair!)
	var blocked_skins: Array = cohort_rule.get("blocked_skin_palette_ids", []) as Array
	var bright_skins: Array = cohort_rule.get("bright_skin_palette_ids", []) as Array
	var req_skin_id: String = str(spec.get("skin_palette_id", "")).strip_edges()
	var skin_pal: Dictionary = _find_palette_by_id(_skin_palettes, req_skin_id) if (not req_skin_id.is_empty() and not blocked_skins.has(req_skin_id)) else {}
	if skin_pal.is_empty():
		var eligible_skins: Array = []
		for sk_raw: Variant in _filter_by_parent_race(_skin_palettes, parent_race_id):
			var sk: Dictionary = (sk_raw as Dictionary).duplicate()
			var skid: String = str(sk.get("id", ""))
			if blocked_skins.has(skid):
				continue
			var skw: int = maxi(1, int(sk.get("weight", 10)))
			if bright_skins.has(skid):
				skw *= 3
			sk["_eff_w"] = skw
			eligible_skins.append(sk)
		skin_pal = _pick_weighted_dict(eligible_skins if not eligible_skins.is_empty() else _filter_by_parent_race(_skin_palettes, parent_race_id), "_eff_w" if not eligible_skins.is_empty() else "weight", "%s|pal|skin" % master_key)
	var skin_palette_id: String = str(skin_pal.get("id", "skin_warm_ochre_04"))
	var skin_tone_hex: String = _ensure_hex(str(skin_pal.get("skinBase", "#dfb18b")), "#dfb18b")
	var skin_warm_hex: String = _ensure_hex(str(skin_pal.get("skinWarm", skin_tone_hex)), skin_tone_hex)
	var skin_shadow_hex: String = _ensure_hex(str(skin_pal.get("skinShadow", skin_tone_hex)), skin_tone_hex)

	var blocked_hair_pals: Array = cohort_rule.get("blocked_hair_palette_ids", []) as Array
	var silver_hair_ids: Array = cohort_rule.get("silver_hair_palette_ids", []) as Array
	var sp_hair_ids: Array = cohort_rule.get("salt_and_pepper_hair_palette_ids", []) as Array
	var req_hair_pal_id: String = str(spec.get("hair_palette_id", "")).strip_edges()
	var hair_pal: Dictionary = {}
	if not req_hair_pal_id.is_empty() and not blocked_hair_pals.has(req_hair_pal_id):
		hair_pal = _find_palette_by_id(_hair_palettes, req_hair_pal_id)
	if hair_pal.is_empty():
		var silver_prob: float = float(cohort_rule.get("silver_hair_probability", 0.0))
		var sp_prob: float = float(cohort_rule.get("salt_and_pepper_probability", 0.0))
		var hc_roll: float = float(_hash_range_int("%s|pal|hair_cohort_roll" % master_key, 0, 999)) / 1000.0
		if age_cohort == "elder" and not silver_hair_ids.is_empty() and hc_roll < silver_prob:
			var sp_idx: int = _hash_range_int("%s|pal|hair_silver_pick" % master_key, 0, silver_hair_ids.size() - 1)
			hair_pal = _find_palette_by_id(_hair_palettes, str(silver_hair_ids[sp_idx]))
		elif not sp_hair_ids.is_empty() and hc_roll < sp_prob:
			var mp_idx: int = _hash_range_int("%s|pal|hair_sp_pick" % master_key, 0, sp_hair_ids.size() - 1)
			hair_pal = _find_palette_by_id(_hair_palettes, str(sp_hair_ids[mp_idx]))
	if hair_pal.is_empty():
		var eligible_hair_pals: Array = []
		for hp_raw: Variant in _filter_by_parent_race(_hair_palettes, parent_race_id):
			var hp_d: Dictionary = hp_raw as Dictionary
			if not blocked_hair_pals.has(str(hp_d.get("id", ""))):
				eligible_hair_pals.append(hp_d)
		if eligible_hair_pals.is_empty():
			var fb_hp: String = str(cohort_rule.get("fallback_hair_palette_id", "hair_chestnut_warm"))
			hair_pal = _find_palette_by_id(_hair_palettes, fb_hp)
		else:
			hair_pal = _pick_weighted_dict(eligible_hair_pals, "weight", "%s|pal|hair" % master_key)
	var hair_palette_id: String = str(hair_pal.get("id", "hair_chestnut_warm"))
	var hair_color_hex: String = _ensure_hex(str(hair_pal.get("hairBase", "#2a201b")), "#2a201b")
	var hair_hi_hex: String = _ensure_hex(str(hair_pal.get("hairHighlight", hair_color_hex)), hair_color_hex)
	var eyebrow_color_hex: String = _ensure_hex(str(hair_pal.get("browColor", hair_color_hex)), hair_color_hex)
	var beard_color_hex: String = _ensure_hex(str(hair_pal.get("beardColor", hair_color_hex)), hair_color_hex)
	if age_cohort == "elder":
		var tint_hex: String = _ensure_hex(str(cohort_rule.get("silver_hair_tint_hex", "#d2d8e2")), "#d2d8e2")
		var tint_blend: float = float(cohort_rule.get("silver_hair_tint_blend", 0.62))
		var all_silver_ids: Array = _demographic_rules.get("silver_grey_hair_palette_ids", []) as Array
		if not all_silver_ids.has(hair_palette_id):
			hair_color_hex = "#" + Color.html(hair_color_hex).lerp(Color.html(tint_hex), tint_blend).to_html(false)
			hair_hi_hex = "#" + Color.html(hair_hi_hex).lerp(Color.html(tint_hex), tint_blend).to_html(false)
			eyebrow_color_hex = "#" + Color.html(eyebrow_color_hex).lerp(Color.html(tint_hex), tint_blend * 0.75).to_html(false)
			beard_color_hex = "#" + Color.html(beard_color_hex).lerp(Color.html(tint_hex), tint_blend).to_html(false)

	var bright_irises: Array = cohort_rule.get("bright_iris_palette_ids", []) as Array
	var req_iris_id: String = str(spec.get("iris_palette_id", "")).strip_edges()
	var iris_pal: Dictionary = _find_palette_by_id(_iris_palettes, req_iris_id) if not req_iris_id.is_empty() else {}
	if iris_pal.is_empty():
		var eligible_irises: Array = []
		for ir_raw: Variant in _filter_by_parent_race(_iris_palettes, parent_race_id):
			var ir: Dictionary = (ir_raw as Dictionary).duplicate()
			var irw: int = maxi(1, int(ir.get("weight", 10)))
			if bright_irises.has(str(ir.get("id", ""))):
				irw *= 3
			ir["_eff_w"] = irw
			eligible_irises.append(ir)
		iris_pal = _pick_weighted_dict(eligible_irises if not eligible_irises.is_empty() else _filter_by_parent_race(_iris_palettes, parent_race_id), "_eff_w" if not eligible_irises.is_empty() else "weight", "%s|pal|iris" % master_key)
	var iris_palette_id: String = str(iris_pal.get("id", "iris_deep_amber"))
	var eye_iris_hex: String = _ensure_hex(str(iris_pal.get("irisDark", "#8f511c")), "#8f511c")
	var eye_iris_bright_hex: String = _ensure_hex(str(iris_pal.get("irisBright", eye_iris_hex)), eye_iris_hex)

	var eye_pupil_style: String = str(race_prof.get("defaultEyePupilStyle", "round")).strip_edges().to_lower()
	if not VALID_PUPIL_STYLES.has(eye_pupil_style):
		eye_pupil_style = "round"

	# 4. Culturally weighted outfit & dye palette (ZERO chancellor surcoat on general citizens!)
	var blocked_outfits: Array = cohort_rule.get("blocked_outfit_ids", []) as Array
	var pref_outfits: Array = cohort_rule.get("preferred_outfit_ids", []) as Array
	var blocked_outfit_kw: Array = []
	blocked_outfit_kw.append_array(cohort_rule.get("blocked_outfit_keywords", []) as Array)
	blocked_outfit_kw.append_array(sex_rule.get("blocked_outfit_keywords", []) as Array)
	var outfit_id: String = str(story_pin.get("outfit_id", spec.get("outfit_id", ""))).strip_edges()
	outfit_id = saved.get("outfit_id", outfit_id)
	var allow_chancellor: bool = is_named or pool_role == "chancellor"
	if not allow_chancellor and FORBIDDEN_GENERAL_OUTFIT_IDS.has(outfit_id):
		outfit_id = ""
	if not is_named and not outfit_id.is_empty():
		if blocked_outfits.has(outfit_id) or _matches_any_demographic_keyword(outfit_id, blocked_outfit_kw):
			outfit_id = ""
	if outfit_id.is_empty() or not _outfit_defs_by_id.has(outfit_id):
		var pool_outfits: Array = pool.get("outfits", []) as Array
		var filtered_outfits: Array = []
		for o_raw: Variant in pool_outfits:
			if not (o_raw is Dictionary):
				continue
			var od: Dictionary = (o_raw as Dictionary).duplicate()
			var oid: String = str(od.get("id", ""))
			if not _outfit_defs_by_id.has(oid):
				continue
			if (not allow_chancellor) and FORBIDDEN_GENERAL_OUTFIT_IDS.has(oid):
				continue
			if not is_named and (blocked_outfits.has(oid) or _matches_any_demographic_keyword(oid, blocked_outfit_kw)):
				continue
			var ow: int = maxi(1, int(od.get("weight", 10)))
			if pref_outfits.has(oid):
				ow *= 3
			od["_eff_w"] = ow
			filtered_outfits.append(od)
		if filtered_outfits.is_empty():
			var fb_outfit: String = str(cohort_rule.get("fallback_outfit_id", ""))
			if culture_id == "steppe_nomad":
				outfit_id = "steppe_herder_fleece" if age_cohort == "child" else "steppe_deel_a"
			elif not fb_outfit.is_empty() and _outfit_defs_by_id.has(fb_outfit):
				outfit_id = fb_outfit
			else:
				outfit_id = "freeport_civilian_linen_tunic"
		else:
			var picked_outfit: Dictionary = _pick_weighted_dict(filtered_outfits, "_eff_w", "%s|wardrobe|outfit" % master_key)
			outfit_id = str(picked_outfit.get("id", "freeport_civilian_linen_tunic"))

	var outfit_def: Dictionary = _outfit_defs_by_id.get(outfit_id, {}) as Dictionary
	var silhouette_tag: String = str(outfit_def.get("silhouetteTag", outfit_id))
	var outfit_plan: String = "A" if outfit_id == "steppe_deel_a" else ("B" if outfit_id == "steppe_falconer_b" else "")

	var dye_palette_id: String = str(story_pin.get("dye_palette_id", spec.get("dye_palette_id", ""))).strip_edges()
	dye_palette_id = saved.get("dye_palette_id", dye_palette_id)
	if dye_palette_id.is_empty() or not _dye_palettes_by_id.has(dye_palette_id):
		var pool_dyes: Array = pool.get("paletteSets", []) as Array
		var dye_choices: Array = []
		var use_cosmopolitan_dyes: bool = (not is_named) and _dye_palettes_by_id.size() > pool_dyes.size() and (
			pool_dyes.size() < 5 and _hash_range_int("%s|wardrobe|cosmo_dye" % master_key, 0, 99) < 35
			or _hash_range_int("%s|wardrobe|cosmo_dye" % master_key, 0, 99) < 22
		)
		if not use_cosmopolitan_dyes:
			for d_id_raw: Variant in pool_dyes:
				var did: String = str(d_id_raw)
				if _dye_palettes_by_id.has(did):
					dye_choices.append(_dye_palettes_by_id[did])
		if dye_choices.is_empty():
			var all_dye_keys: Array = _dye_palettes_by_id.keys()
			all_dye_keys.sort()
			for dk: Variant in all_dye_keys:
				dye_choices.append(_dye_palettes_by_id[dk])
		var picked_dye: Dictionary = _pick_weighted_dict(dye_choices, "weight", "%s|wardrobe|dye" % master_key)
		dye_palette_id = str(picked_dye.get("id", "freeport_harbor_navy"))

	var dye_pal: Dictionary = _dye_palettes_by_id.get(dye_palette_id, {
		"id": dye_palette_id,
		"fabricPrimary": "#284c7a",
		"fabricTrim": "#d9a441",
		"leather": "#593b25",
		"metal": "#b8bfc9",
	}) as Dictionary
	var fabric_primary_hex: String = _ensure_hex(str(dye_pal.get("fabricPrimary", "#284c7a")), "#284c7a")
	var fabric_trim_hex: String = _ensure_hex(str(dye_pal.get("fabricTrim", "#d9a441")), "#d9a441")
	var leather_hex: String = _ensure_hex(str(dye_pal.get("leather", "#593b25")), "#593b25")
	var metal_hex: String = _ensure_hex(str(dye_pal.get("metal", "#b8bfc9")), "#b8bfc9")

	# 5. Assemble modular garment pieces (outfit pieces + headwear/face accessories + story pins)
	var pieces_by_key: Dictionary = {} # mount_slot_key -> piece dict
	var ordered_pieces: Array[Dictionary] = []
	var pinned_signature_items: Array[String] = []

	var outfit_pieces: Array = outfit_def.get("pieces", []) as Array
	for p_raw: Variant in outfit_pieces:
		if not (p_raw is Dictionary):
			continue
		var p: Dictionary = p_raw as Dictionary
		var gid: String = str(p.get("garmentId", "")).strip_edges()
		if gid.is_empty():
			continue
		if (not allow_chancellor) and FORBIDDEN_GENERAL_GARMENT_IDS.has(gid):
			continue
		var is_opt: bool = bool(p.get("optional", false))
		if is_opt:
			var keep_roll: int = _hash_range_int("%s|opt|%s" % [master_key, gid], 0, 99)
			if keep_roll >= 62:
				continue
		var norm_layer: int = int(p.get("layer", 2))
		var p_host: String = str(p.get("hostSlot", "upper_outfit"))
		var p_mounts: Array = p.get("mountSlots", ["outer_top"]) as Array
		# Keep outer_top & waist_ornament on L2 shell so compact races maintain zero cross-layer forearm/waist overlap,
		# and use L1 tight boot fit for dwarves so stout calves maintain clean inter-leg separation.
		if p_host == "upper_outfit" and p_mounts.has("outer_top") and norm_layer > 2:
			norm_layer = 2
		elif p_host == "waist_ornament" and norm_layer > 2:
			norm_layer = 2
		elif p_host == "footwear_shoes" and parent_race_id == "dwarf":
			norm_layer = 1
		var norm_piece: Dictionary = _normalize_piece_spec(
			gid,
			p_host,
			p_mounts,
			norm_layer,
			false,
			"cultural_outfit"
		)
		_insert_piece_non_conflicting(ordered_pieces, pieces_by_key, norm_piece, false)

	# Headwear variation from pool if outfit didn't already mount headwear
	var headwear_id: String = ""
	for ep: Dictionary in ordered_pieces:
		if str(ep.get("host_slot", "")) == "headwear_hat":
			headwear_id = str(ep.get("garment_id", ""))
			break
	if headwear_id.is_empty():
		var hw_pool_id: String = str(pool.get("headwearPool", ""))
		var hw_entry: Dictionary = _pick_accessory_from_pool(hw_pool_id, traits, "%s|acc|headwear" % master_key)
		var hw_gid_raw: Variant = hw_entry.get("garmentId", null)
		if hw_gid_raw != null and not str(hw_gid_raw).strip_edges().is_empty():
			headwear_id = str(hw_gid_raw).strip_edges()
			var hw_piece: Dictionary = _normalize_piece_spec(
				headwear_id,
				str(hw_entry.get("hostSlot", "headwear_hat")),
				hw_entry.get("mountSlots", ["hat"]) as Array,
				int(hw_entry.get("layer", 2)),
				false,
				"cultural_headwear"
			)
			_insert_piece_non_conflicting(ordered_pieces, pieces_by_key, hw_piece, false)

	# Face accessory variation from pool
	var face_accessory_id: String = ""
	var fa_pool_id: String = str(pool.get("faceAccessoryPool", ""))
	var fa_entry: Dictionary = _pick_accessory_from_pool(fa_pool_id, traits, "%s|acc|face" % master_key)
	var fa_gid_raw: Variant = fa_entry.get("garmentId", null)
	if fa_gid_raw != null and not str(fa_gid_raw).strip_edges().is_empty():
		face_accessory_id = str(fa_gid_raw).strip_edges()
		var fa_piece: Dictionary = _normalize_piece_spec(
			face_accessory_id,
			str(fa_entry.get("hostSlot", "face_accessory")),
			fa_entry.get("mountSlots", ["eyes"]) as Array,
			int(fa_entry.get("layer", 2)),
			false,
			"cultural_face_accessory"
		)
		_insert_piece_non_conflicting(ordered_pieces, pieces_by_key, fa_piece, false)

	# Named NPC story pinned garments ALWAYS take precedence and are never stripped!
	var pinned_garments_list: Array = []
	if story_pin.has("pinned_garments") and story_pin["pinned_garments"] is Array:
		pinned_garments_list.append_array(story_pin["pinned_garments"] as Array)
	if spec.has("pinned_items") and spec["pinned_items"] is Array:
		pinned_garments_list.append_array(spec["pinned_items"] as Array)
	if spec.has("pinned_signature_items") and spec["pinned_signature_items"] is Array:
		pinned_garments_list.append_array(spec["pinned_signature_items"] as Array)
	# Backwards-compat: if a named NPC spec explicitly supplies wearable_id, honor it as a story pin!
	var explicit_wearable: String = str(spec.get("wearable_id", "")).strip_edges()
	if is_named and not explicit_wearable.is_empty():
		var already_listed: bool = false
		for pg_raw: Variant in pinned_garments_list:
			if pg_raw is Dictionary and str((pg_raw as Dictionary).get("garment_id", "")) == explicit_wearable:
				already_listed = true
				break
			elif pg_raw is String and str(pg_raw) == explicit_wearable:
				already_listed = true
				break
		if not already_listed:
			var mapped_slot: Dictionary = _map_legacy_slot_to_v2(
				str(spec.get("wearable_slot", "torso")),
				explicit_wearable
			)
			pinned_garments_list.append({
				"garment_id": explicit_wearable,
				"host_slot": str(mapped_slot["host_slot"]),
				"mount_slots": mapped_slot["mount_slots"],
				"layer": int(mapped_slot["layer"]),
			})

	for pg_raw: Variant in pinned_garments_list:
		var pg_gid: String = ""
		var pg_host: String = "upper_outfit"
		var pg_mounts: Array = ["outer_top"]
		var pg_layer: int = 2
		if pg_raw is String:
			pg_gid = str(pg_raw).strip_edges()
			var inf: Dictionary = _infer_garment_slots(pg_gid)
			pg_host = str(inf["host_slot"])
			pg_mounts = inf["mount_slots"] as Array
			pg_layer = int(inf["layer"])
		elif pg_raw is Dictionary:
			var pgd: Dictionary = pg_raw as Dictionary
			pg_gid = str(pgd.get("garment_id", pgd.get("item_id", ""))).strip_edges()
			var inf: Dictionary = _infer_garment_slots(pg_gid)
			pg_host = str(pgd.get("host_slot", inf["host_slot"]))
			pg_mounts = (pgd.get("mount_slots", inf["mount_slots"]) as Array)
			pg_layer = int(pgd.get("layer", inf["layer"]))
		if pg_gid.is_empty():
			continue
		if (not is_named) and FORBIDDEN_GENERAL_GARMENT_IDS.has(pg_gid):
			continue
		var pin_piece: Dictionary = _normalize_piece_spec(pg_gid, pg_host, pg_mounts, pg_layer, true, "story_pin")
		_insert_piece_non_conflicting(ordered_pieces, pieces_by_key, pin_piece, true)
		if not pinned_signature_items.has(pg_gid):
			pinned_signature_items.append(pg_gid)
		if pg_host == "headwear_hat":
			headwear_id = pg_gid
		elif pg_host == "face_accessory":
			face_accessory_id = pg_gid

	if saved.is_empty():
		_outfits.dress(race_id, culture_id, faction_id, master_key, ordered_pieces)
	else:
		ordered_pieces.assign(saved.garment_pieces.duplicate(true))
	headwear_id = ""
	face_accessory_id = ""
	for piece: Dictionary in ordered_pieces:
		if piece.host_slot == "headwear_hat":
			headwear_id = piece.garment_id
		if piece.host_slot == "face_accessory":
			face_accessory_id = piece.garment_id

	var weapon_pieces: Array[Dictionary] = []
	if story_pin.has("pinned_weapons") and story_pin["pinned_weapons"] is Array:
		for pw_raw: Variant in (story_pin["pinned_weapons"] as Array):
			if pw_raw is Dictionary:
				var pwd: Dictionary = (pw_raw as Dictionary).duplicate(true)
				var wid: String = str(pwd.get("item_id", "")).strip_edges()
				if not wid.is_empty():
					pwd["pinned"] = true
					weapon_pieces.append(pwd)
					if not pinned_signature_items.has(wid):
						pinned_signature_items.append(wid)

	# Hard safety invariant: general citizens NEVER carry the chancellor surcoat!
	var has_chancellor_surcoat: bool = false
	for p_check: Dictionary in ordered_pieces:
		if str(p_check.get("garment_id", "")) == CHANCELLOR_SURCOAT_ID:
			has_chancellor_surcoat = true
			break

	# Build canonical Rust AppearanceRecipeV2 payload (exact camelCase contract)
	var palette_channels: Dictionary = {
		"skin_base": skin_tone_hex,
		"skin_warm": skin_warm_hex,
		"skin_shadow": skin_shadow_hex,
		"hair_base": hair_color_hex,
		"hair_highlight": hair_hi_hex,
		"iris_dark": eye_iris_hex,
		"iris_bright": eye_iris_bright_hex,
		"brow": eyebrow_color_hex,
		"fabric_primary": fabric_primary_hex,
		"fabric_trim": fabric_trim_hex,
		"leather": leather_hex,
		"metal": metal_hex,
	}
	if not beard_id.is_empty():
		palette_channels["beard"] = beard_color_hex

	var raw_face_style: String = str(story_pin.get("face_style", spec.get("face_style", spec.get("faceStyle", _default_face_style)))).strip_edges().to_lower()
	var face_style: String = raw_face_style if VALID_FACE_STYLES.has(raw_face_style) else DEFAULT_FACE_STYLE

	var appearance_recipe: Dictionary = {
		"schemaVersion": 2,
		"styleId": CANONICAL_STYLE_ID,
		"v7StyleVersion": "v7_hybrid_final_v1",
		"actorId": actor_slug,
		"raceId": race_id,
		"sex": sex,
		"ageCohort": age_cohort,
		"rigVersion": "avatar20_face5_v2",
		"rigProfileId": rig_profile_id,
		"bodyProfile": {
			"profileId": _sanitize_slug(rig_profile_id, "standard"),
			"archetype": body_archetype,
			"heightPermille": recipe_height_permille,
			"shoulderPermille": shoulder_permille,
			"waistPermille": waist_permille,
			"hipPermille": hip_permille,
			"musclePermille": muscle_permille,
		},
		"heightScale": recipe_height_scale,
		"heightCm": recipe_height_cm,
		"facePresetId": _sanitize_slug(face_preset_id, "face_oval_balanced_01"),
		"faceStyle": face_style,
		"eyeShapeId": _sanitize_slug(eye_shape_id, "almond_neutral_01"),
		"noseStyleId": _sanitize_slug(nose_style_id, "straight_classic_01"),
		"mouthStyleId": _sanitize_slug(mouth_style_id, "balanced_neutral_01"),
		"hairstyleId": _sanitize_slug(hairstyle_id, "c6_rc_hair_wavy_short"),
		"eyebrowId": _sanitize_slug(eyebrow_id, "brow_straight_02"),
		"earHornAttachmentId": null if ear_horn_attachment_id.is_empty() else _sanitize_slug(ear_horn_attachment_id, "human_default"),
		"speciesAttachments": [],
		"skinToneHex": skin_tone_hex,
		"hairColorHex": hair_color_hex,
		"eyeIrisHex": eye_iris_hex,
		"eyePupilStyle": eye_pupil_style,
		"eyebrowColorHex": eyebrow_color_hex,
		"tattooScarId": null if surface_mark_id.is_empty() else _sanitize_slug(surface_mark_id, "scar_left_cheek_02"),
		"marks": [],
		"paletteIds": {
			"skin": _sanitize_slug(skin_palette_id, "skin_warm_ochre_04"),
			"hair": _sanitize_slug(hair_palette_id, "hair_iron_grey"),
			"iris": _sanitize_slug(iris_palette_id, "iris_deep_amber"),
			"brow": _sanitize_slug(hair_palette_id, "hair_iron_grey"),
		},
		"paletteChannels": palette_channels,
		"culturalWardrobeSeed": appearance_seed,
		"generatorVersion": GENERATOR_VERSION,
		"revision": 1,
	}
	if not profession_id.is_empty():
		appearance_recipe["professionId"] = _sanitize_slug(profession_id, "civilian")
	if not stat_profile_id.is_empty():
		appearance_recipe["statProfileId"] = _sanitize_slug(stat_profile_id, "commoner")
	if not hostile_variant_id.is_empty():
		appearance_recipe["hostileVariantId"] = _sanitize_slug(hostile_variant_id, "raider")
	if not beard_id.is_empty():
		appearance_recipe["beardId"] = _sanitize_slug(beard_id, "beard_neat_trimmed")
		appearance_recipe["beardColorHex"] = beard_color_hex
	if not face_accessory_3d_id.is_empty():
		appearance_recipe["faceAccessoryId"] = _sanitize_slug(face_accessory_3d_id, "acc_monocle_brass_01")

	# Per-actor Godot shader palette overrides (isolated per instance!)
	var palette_overrides: Dictionary = {
		"skin_living": Color.html(skin_tone_hex),
		"hair": Color.html(hair_color_hex),
		"eye_iris": Color.html(eye_iris_hex),
		"cloth_primary": Color.html(fabric_primary_hex),
		"cloth_secondary": Color.html(fabric_trim_hex),
		"cloth_accent": Color.html(metal_hex),
	}

	var piece_ids_sorted: Array[String] = []
	for p_item: Dictionary in ordered_pieces:
		piece_ids_sorted.append(str(p_item.get("garment_id", "")))
	piece_ids_sorted.sort()

	var visual_signature: String = "%s|%s|%s|%s|%s|%s|%s|%s|%d|%s|%s|%s|%s|%s|%s|%s|%s|%s" % [
		race_id,
		sex,
		age_cohort,
		face_preset_id,
		eye_shape_id,
		nose_style_id,
		mouth_style_id,
		hairstyle_id,
		height_cm,
		skin_palette_id,
		hair_palette_id,
		iris_palette_id,
		outfit_id,
		dye_palette_id,
		headwear_id,
		beard_id,
		face_accessory_3d_id,
		",".join(piece_ids_sorted),
	]

	var option3_presets: Dictionary = _resolve_npc_option3_presets(
		master_key,
		race_id,
		parent_race_id,
		culture_id,
		raw_role,
		spec,
		story_pin,
		skin_tone_hex,
		sex,
		age_cohort,
		sex_rule,
		cohort_rule
	)
	var lip_palette_id: String = str(option3_presets.get("lipColorId", "natural_warm"))
	var lip_color_hex: String = _ensure_hex(str(option3_presets.get("lipColorHex", "#c9886a")), "#c9886a")
	appearance_recipe["lipPaletteId"] = lip_palette_id
	appearance_recipe["lipColorHex"] = lip_color_hex
	appearance_recipe["option3Presets"] = option3_presets.duplicate(true)
	appearance_recipe["expressionId"] = str(option3_presets.get("expressionId", "neutral"))
	appearance_recipe["blinkStage"] = int(option3_presets.get("blinkStage", 0))
	var option3_signature: String = "%s|%s|%s|%s|%s|%s|%s|%s|%s|%s|%s|%s" % [
		sex,
		age_cohort,
		str(option3_presets.get("faceShapeId", "oval_balanced")),
		str(option3_presets.get("hairstyleId", "short_crop")),
		str(option3_presets.get("hairColorId", "chestnut_warm")),
		str(option3_presets.get("eyeShapeId", "standard_almond_4x2")),
		str(option3_presets.get("irisColorId", "sapphire_blue")),
		str(option3_presets.get("eyebrowId", "soft_straight")),
		str(option3_presets.get("noseStyleId", "straight_classic")),
		str(option3_presets.get("mouthStyleId", "natural_thin")),
		lip_palette_id,
		str(option3_presets.get("beardId", "none")),
	]

	var v7_glove_id: String = ""
	var glove_pool_v7: Array = Wardrobe.v7_cgrip_glove_ids()
	if not glove_pool_v7.is_empty() and _hash_range_int("%s|v7|glove_wear" % master_key, 0, 99) < (25 if age_cohort == "child" else 68):
		var eligible_gloves: Array[String] = []
		for gid_v: Variant in glove_pool_v7:
			var gid_s: String = str(gid_v)
			if age_cohort == "child" and _matches_any_demographic_keyword(gid_s, blocked_outfit_kw):
				continue
			eligible_gloves.append(gid_s)
		if not eligible_gloves.is_empty():
			v7_glove_id = eligible_gloves[_hash_range_int("%s|v7|glove_pick" % master_key, 0, eligible_gloves.size() - 1)]

	var v7_pure_human_presets: Dictionary = resolve_v7_pure_human_preset_bundle(
		master_key,
		race_id,
		sex,
		age_cohort,
		raw_role,
		spec
	)

	var identity: Dictionary = {
		"npc_id": stable_id,
		"stable_npc_id": stable_id,
		"actor_slug": actor_slug,
		"world_seed": seed_val,
		"generator_version": GENERATOR_VERSION,
		"candidate_index": candidate_index,
		"appearance_seed": appearance_seed,
		"is_named_npc": is_named,
		"story_pin_id": story_pin_id,
		"pinned_signature_items": pinned_signature_items,
		"settlement_archetype": settlement_archetype,
		"sex": sex,
		"age_cohort": age_cohort,
		"profession_id": profession_id,
		"stat_profile_id": stat_profile_id,
		"hostile_variant_id": hostile_variant_id,
		"culture_id": culture_id,
		"faction_id": faction_id,
		"role": raw_role,
		"resolved_pool_role": pool_role,
		"district_id": district_id,
		"uniform_policy": uniform_policy,
		"race_id": race_id,
		"parent_race_id": parent_race_id,
		"rig_profile_id": rig_profile_id,
		"body_archetype": body_archetype,
		"height_scale": height_scale,
		"demographic_height_scale": height_scale,
		"head_scale_mul": head_scale_mul,
		"posture_stoop_deg": posture_stoop_deg,
		"height_cm": height_cm,
		"height_permille": height_permille,
		"shoulder_permille": shoulder_permille,
		"waist_permille": waist_permille,
		"hip_permille": hip_permille,
		"muscle_permille": muscle_permille,
		"face_preset_id": face_preset_id,
		"face_style": face_style,
		"eye_shape_id": eye_shape_id,
		"nose_style_id": nose_style_id,
		"mouth_style_id": mouth_style_id,
		"lip_palette_id": lip_palette_id,
		"lip_color_hex": lip_color_hex,
		"ear_horn_attachment_id": ear_horn_attachment_id,
		"face_accessory_3d_id": face_accessory_3d_id,
		"hairstyle_id": hairstyle_id,
		"eyebrow_id": eyebrow_id,
		"beard_id": beard_id,
		"surface_mark_id": surface_mark_id,
		"eye_pupil_style": eye_pupil_style,
		"skin_palette_id": skin_palette_id,
		"skin_tone_hex": skin_tone_hex,
		"hair_palette_id": hair_palette_id,
		"hair_color_hex": hair_color_hex,
		"iris_palette_id": iris_palette_id,
		"eye_iris_hex": eye_iris_hex,
		"eyebrow_color_hex": eyebrow_color_hex,
		"beard_color_hex": beard_color_hex,
		"outfit_id": outfit_id,
		"outfit_plan": outfit_plan,
		"silhouette_tag": silhouette_tag,
		"dye_palette_id": dye_palette_id,
		"dye_palette": {
			"fabricPrimary": fabric_primary_hex,
			"fabricTrim": fabric_trim_hex,
			"leather": leather_hex,
			"metal": metal_hex,
		},
		"headwear_id": headwear_id,
		"face_accessory_id": face_accessory_id,
		"v7_glove_id": v7_glove_id,
		"garment_pieces": ordered_pieces,
		"weapon_pieces": weapon_pieces,
		"appearance_recipe": appearance_recipe,
		"palette_overrides": palette_overrides,
		"visual_signature": visual_signature,
		"style_id": CANONICAL_STYLE_ID,
		"canonical_v7": true,
		"legacy_fallback_active": false,
		"option3_presets": option3_presets,
		"option3_signature": option3_signature,
		"v7_style_version": "v7_hybrid_final_v1",
		"v7_pure_human_eligible": bool(v7_pure_human_presets.get("eligible", false)),
		"v7_pure_human_presets": v7_pure_human_presets,
		"v7_traveler_wearable_id": str(v7_pure_human_presets.get("traveler_wearable_id", "")),
		"has_chancellor_surcoat": has_chancellor_surcoat,
	}
	return identity


func _resolve_npc_option3_presets(
	master_key: String,
	race_id: String,
	parent_race_id: String,
	culture_id: String,
	role: String,
	spec: Dictionary,
	story_pin: Dictionary,
	skin_tone_hex: String,
	resolved_sex: String = "",
	resolved_age_cohort: String = "adult",
	sex_rule: Dictionary = {},
	cohort_rule: Dictionary = {}
) -> Dictionary:
	var race_low := (race_id + " " + parent_race_id).to_lower()
	var cult_low := culture_id.to_lower()
	var role_low := role.to_lower()
	var is_elf := race_low.contains("elf") or race_low.contains("drow") or cult_low.contains("silverwoods")
	var is_dwarf := race_low.contains("dwarf") or cult_low.contains("copperanvil")
	var is_fierce := race_low.contains("orc") or race_low.contains("dragonborn") or race_low.contains("tiefling")
	var is_noble := role_low.contains("noble") or role_low.contains("paladin") or role_low.contains("mage") or role_low.contains("scholar") or cult_low.contains("morningstar")
	var is_scout := role_low.contains("scout") or role_low.contains("ranger") or role_low.contains("hunter") or role_low.contains("rogue") or role_low.contains("pirate") or role_low.contains("guard")

	var raw_gender := resolved_sex if (resolved_sex == "male" or resolved_sex == "female") else str(story_pin.get("sex", story_pin.get("gender", spec.get("sex", spec.get("gender", ""))))).strip_edges().to_lower()
	var gender := raw_gender if (raw_gender == "male" or raw_gender == "female") else ("female" if (_hash_safe_int("%s|opt3|gender" % master_key) % 2) == 1 else "male")
	var is_female := gender == "female"
	var age_cohort := resolved_age_cohort if not resolved_age_cohort.is_empty() else "adult"

	# 1. Orthogonal Face Shape (8 shapes, racially & cohort weighted)
	var blocked_o3_faces: Array = cohort_rule.get("blocked_option3_face_shape_ids", []) as Array
	var pref_o3_faces: Array = cohort_rule.get("preferred_option3_face_shape_ids", []) as Array
	var face_items: Array = []
	for fid_v: Variant in CosmeticsV7.OPTION3_FACE_SHAPES.keys():
		var fid := str(fid_v)
		if blocked_o3_faces.has(fid):
			continue
		var w := 10
		if is_elf:
			if fid == "elven_tapered": w = 42
			elif fid in ["noble_slender", "heart_delicate"]: w = 22
			elif fid in ["broad_jaw", "square_sturdy"]: w = 2
		elif is_dwarf:
			if fid in ["broad_jaw", "square_sturdy"]: w = 36
			elif fid == "soft_round": w = 16
			elif fid in ["elven_tapered", "heart_delicate"]: w = 1
		elif is_fierce:
			if fid in ["broad_jaw", "angular_heroic", "square_sturdy"]: w = 28
			elif fid == "elven_tapered": w = 2
		else:
			if fid == "elven_tapered": w = 1
			elif is_female and fid in ["oval_balanced", "heart_delicate", "soft_round", "noble_slender"]: w = 20
			elif not is_female and fid in ["angular_heroic", "square_sturdy", "oval_balanced", "broad_jaw"]: w = 20
		if pref_o3_faces.has(fid):
			w *= 3
		face_items.append({"id": fid, "w": w})
	var face_shape_id := str(_pick_weighted_dict(face_items, "w", "%s|opt3|face_shape" % master_key).get("id", "oval_balanced"))

	# 2. Orthogonal Hairstyle (ALL 24 hairstyles, strictly cohort & sex gated!)
	var blocked_o3_cohort_hair: Array = cohort_rule.get("blocked_option3_hairstyle_ids", []) as Array
	var blocked_o3_sex_hair: Array = sex_rule.get("blocked_option3_hairstyle_ids", []) as Array
	var pref_o3_cohort_hair: Array = cohort_rule.get("preferred_option3_hairstyle_ids", []) as Array
	var pref_o3_sex_hair: Array = sex_rule.get("preferred_option3_hairstyle_ids", []) as Array
	var hair_items: Array = []
	for hid_v: Variant in CosmeticsV7.OPTION3_HAIRSTYLES.keys():
		var hid := str(hid_v)
		if blocked_o3_cohort_hair.has(hid) or blocked_o3_sex_hair.has(hid):
			continue
		var w := 10
		if pref_o3_sex_hair.has(hid):
			w = 20
		if pref_o3_cohort_hair.has(hid):
			w += 14
		if is_elf and hid in ["elven_cascades", "long_straight", "braided_crown", "half_up_ribbon"]:
			w += 16
		if is_dwarf and hid in ["dwarven_double_braid", "wild_mane", "samurai_topknot", "short_crop"]:
			w += 16
		if is_noble and hid in ["noble_curls", "braided_crown", "slick_back", "half_up_ribbon"]:
			w += 8
		if is_scout and hid in ["ranger_shag", "curtain_wolf", "high_ponytail", "raider_mohawk", "undercut_quiff", "low_side_braid"]:
			w += 8
		hair_items.append({"id": hid, "w": w})
	var fb_o3_hair_map: Dictionary = cohort_rule.get("fallback_option3_hairstyle_by_sex", {}) as Dictionary
	var fb_o3_hair: String = str(fb_o3_hair_map.get(gender, "short_crop"))
	var hairstyle_id := fb_o3_hair if hair_items.is_empty() else str(_pick_weighted_dict(hair_items, "w", "%s|opt3|hairstyle" % master_key).get("id", fb_o3_hair))

	# 3. Orthogonal Hair Color (cohort-aware elder silver >= 85% and middle-aged salt-and-pepper!)
	var blocked_o3_hcol: Array = cohort_rule.get("blocked_option3_hair_color_ids", []) as Array
	var silver_o3_hcols: Array = cohort_rule.get("silver_option3_hair_color_ids", []) as Array
	var sp_o3_hcols: Array = cohort_rule.get("salt_and_pepper_option3_hair_color_ids", []) as Array
	var picked_hcol: Dictionary = {}
	var o3_hc_roll: float = float(_hash_range_int("%s|opt3|hair_color_cohort" % master_key, 0, 999)) / 1000.0
	if age_cohort == "elder" and not silver_o3_hcols.is_empty() and o3_hc_roll < float(cohort_rule.get("silver_hair_probability", 0.90)):
		var target_silver_id: String = str(silver_o3_hcols[_hash_range_int("%s|opt3|hair_silver_pick" % master_key, 0, silver_o3_hcols.size() - 1)])
		for hc: Dictionary in CosmeticsV7.OPTION3_HAIR_COLORS:
			if str(hc["id"]) == target_silver_id:
				picked_hcol = hc
				break
	elif not sp_o3_hcols.is_empty() and o3_hc_roll < float(cohort_rule.get("salt_and_pepper_probability", 0.0)):
		var target_sp_id: String = str(sp_o3_hcols[_hash_range_int("%s|opt3|hair_sp_pick" % master_key, 0, sp_o3_hcols.size() - 1)])
		for hc: Dictionary in CosmeticsV7.OPTION3_HAIR_COLORS:
			if str(hc["id"]) == target_sp_id:
				picked_hcol = hc
				break
	if picked_hcol.is_empty():
		var hcol_items: Array = []
		for hc: Dictionary in CosmeticsV7.OPTION3_HAIR_COLORS:
			var hcid := str(hc["id"])
			if blocked_o3_hcol.has(hcid):
				continue
			var is_vivid := hcid in ["amethyst_dusk", "crimson_flame", "forest_pine", "midnight_indigo"]
			var w := 6 if is_vivid else 13
			if is_elf and hcid in ["silver_mist", "snow_white", "wheat_flaxen", "midnight_indigo", "amethyst_dusk", "forest_pine"]:
				w = 22
			elif is_dwarf and hcid in ["copper_auburn", "ginger_amber", "chestnut_warm", "iron_slate", "espresso_dark"]:
				w = 22
			elif hcid in ["obsidian_black", "espresso_dark", "chestnut_warm", "walnut_brown", "honey_blonde", "copper_auburn", "ash_blonde", "wheat_flaxen"]:
				w = 18
			hcol_items.append({"id": hcid, "base": str(hc["base"]), "w": w})
		picked_hcol = _pick_weighted_dict(hcol_items, "w", "%s|opt3|hair_color" % master_key)
	var hair_color_id := str(picked_hcol.get("id", "chestnut_warm"))
	var opt3_hair_hex := str(picked_hcol.get("base", "#663c26"))

	# 4. Orthogonal Eye Style (ALL 16 styles, forwarding caller eye_shape_id via canonical bridge!)
	var opt3_eye_id := ""
	var req_eye := str(spec.get("eye_shape_id", "")).strip_edges()
	if CosmeticsV7.OPTION3_EYE_SHAPES.has(req_eye):
		opt3_eye_id = req_eye
	elif CosmeticsV7.LEGACY_TO_OPT3_EYE.has(req_eye):
		opt3_eye_id = str(CosmeticsV7.LEGACY_TO_OPT3_EYE[req_eye])
	if opt3_eye_id.is_empty():
		var eye_items: Array = []
		for eid_v: Variant in CosmeticsV7.OPTION3_EYE_SHAPES.keys():
			var eid := str(eid_v)
			var w := 10
			if eid in ["standard_almond_4x2", "noble_refined_4x2", "warm_gentle_4x2"]:
				w = 18
			elif eid in ["fox_slanted_4x2", "stoic_heavy_4x2", "weary_calm_4x2", "rpg_luminous_4x3", "round_bright_4x3"]:
				w = 13
			elif eid in ["pixel_dot_2x2", "pixel_tall_1x2", "pixel_narrow_3x1", "pixel_soft_3x2", "pixel_cheer_arc", "narrow_blade_4x1"]:
				w = 9
			elif eid in ["vertical_slit_4x3", "arcane_glow_4x3"]:
				w = 18 if (is_fierce or is_elf or role_low.contains("mage")) else 6
			eye_items.append({"id": eid, "w": w})
		opt3_eye_id = str(_pick_weighted_dict(eye_items, "w", "%s|opt3|eye_shape" % master_key).get("id", "standard_almond_4x2"))

	# 5. Orthogonal Iris Color (brighter clear irises favored for child!)
	var bright_o3_irises: Array = cohort_rule.get("bright_option3_iris_color_ids", []) as Array
	var iris_items: Array = []
	for ic: Dictionary in CosmeticsV7.OPTION3_IRIS_COLORS:
		var icid := str(ic["id"])
		var iw := 24 if bright_o3_irises.has(icid) else 10
		iris_items.append({"id": icid, "iris": str(ic["iris"]), "w": iw})
	var picked_iris := _pick_weighted_dict(iris_items, "w", "%s|opt3|iris_color" % master_key)
	var iris_color_id := str(picked_iris.get("id", "sapphire_blue"))
	var opt3_iris_hex := str(picked_iris.get("iris", "#3882c6"))

	# 6. Orthogonal Eyebrow (ALL 12 styles, cohort-safe + forwards caller eyebrow_id!)
	var blocked_o3_brows: Array = cohort_rule.get("blocked_option3_eyebrow_ids", []) as Array
	var pref_o3_brows: Array = cohort_rule.get("preferred_option3_eyebrow_ids", []) as Array
	var opt3_brow_id := ""
	var req_brow := str(spec.get("eyebrow_id", "")).strip_edges()
	if CosmeticsV7.OPTION3_EYEBROWS.has(req_brow) and not blocked_o3_brows.has(req_brow):
		opt3_brow_id = req_brow
	elif CosmeticsV7.LEGACY_TO_OPT3_BROW.has(req_brow):
		var mapped_b := str(CosmeticsV7.LEGACY_TO_OPT3_BROW[req_brow])
		if not blocked_o3_brows.has(mapped_b):
			opt3_brow_id = mapped_b
	if opt3_brow_id.is_empty():
		var brow_items: Array = []
		for brid_v: Variant in CosmeticsV7.OPTION3_EYEBROWS.keys():
			var brid := str(brid_v)
			if blocked_o3_brows.has(brid):
				continue
			var w := 10
			if is_elf and brid in ["feathered_curve", "thin_arch", "high_gentle"]: w = 20
			elif is_dwarf and brid in ["thick_bushy", "stern_low", "sword_angled"]: w = 20
			elif is_scout and brid in ["split_scar", "sword_angled", "stern_low"]: w = 18
			elif is_female and brid in ["thin_arch", "soft_straight", "high_gentle", "expressive_curved", "feathered_curve"]: w = 16
			if pref_o3_brows.has(brid):
				w += 14
			brow_items.append({"id": brid, "w": w})
		opt3_brow_id = str(_pick_weighted_dict(brow_items, "w", "%s|opt3|eyebrow" % master_key).get("id", "soft_straight"))

	# 7. Orthogonal Nose (ALL 10 styles, cohort-safe + forwards caller nose_style_id!)
	var blocked_o3_noses: Array = cohort_rule.get("blocked_option3_nose_style_ids", []) as Array
	var opt3_nose_id := ""
	var req_nose := str(spec.get("nose_style_id", "")).strip_edges()
	if CosmeticsV7.OPTION3_NOSES.has(req_nose) and not blocked_o3_noses.has(req_nose):
		opt3_nose_id = req_nose
	elif CosmeticsV7.LEGACY_TO_OPT3_NOSE.has(req_nose):
		var mapped_n := str(CosmeticsV7.LEGACY_TO_OPT3_NOSE[req_nose])
		if not blocked_o3_noses.has(mapped_n):
			opt3_nose_id = mapped_n
	if opt3_nose_id.is_empty():
		var nose_items: Array = []
		for nid_v: Variant in CosmeticsV7.OPTION3_NOSES.keys():
			var nid := str(nid_v)
			if blocked_o3_noses.has(nid):
				continue
			var w := 10
			if nid in ["straight_classic", "button_upturned", "short_soft", "aquiline_ridged", "broad_sturdy", "long_refined"]:
				w = 14
			if is_dwarf and nid in ["broad_sturdy", "curved_hook"]: w = 22
			elif is_elf and nid in ["long_refined", "noble_sharp", "straight_classic"]: w = 20
			nose_items.append({"id": nid, "w": w})
		opt3_nose_id = str(_pick_weighted_dict(nose_items, "w", "%s|opt3|nose" % master_key).get("id", "straight_classic"))

	# 8. Orthogonal Mouth (ALL 10 styles, cohort-safe + forwards caller mouth_style_id!)
	var blocked_o3_mouths: Array = cohort_rule.get("blocked_option3_mouth_style_ids", []) as Array
	var opt3_mouth_id := ""
	var req_mouth := str(spec.get("mouth_style_id", "")).strip_edges()
	if CosmeticsV7.OPTION3_MOUTHS.has(req_mouth) and not blocked_o3_mouths.has(req_mouth):
		opt3_mouth_id = req_mouth
	elif CosmeticsV7.LEGACY_TO_OPT3_MOUTH.has(req_mouth):
		var mapped_m := str(CosmeticsV7.LEGACY_TO_OPT3_MOUTH[req_mouth])
		if not blocked_o3_mouths.has(mapped_m):
			opt3_mouth_id = mapped_m
	if opt3_mouth_id.is_empty():
		var mouth_items: Array = []
		for mid_v: Variant in CosmeticsV7.OPTION3_MOUTHS.keys():
			var mid := str(mid_v)
			if blocked_o3_mouths.has(mid):
				continue
			var w := 10
			if mid == "tusked_fierce":
				w = 28 if is_fierce else 4
			elif mid in ["natural_thin", "gentle_smile", "full_sculpted", "stoic_flat", "smirk_corner", "wide_warm", "heart_cupid"]:
				w = 14
			mouth_items.append({"id": mid, "w": w})
		opt3_mouth_id = str(_pick_weighted_dict(mouth_items, "w", "%s|opt3|mouth" % master_key).get("id", "natural_thin"))

	# 9. Orthogonal Lip Color (ALL 12 lip colors, cohort-safe + forwards caller lip_palette_id!)
	var allowed_o3_lips: Array = cohort_rule.get("allowed_option3_lip_color_ids", []) as Array
	var pref_sex_lips: Array = sex_rule.get("preferred_lip_color_ids", []) as Array
	var picked_lip: Dictionary = {}
	var req_lip := str(spec.get("lip_palette_id", "")).strip_edges()
	if not req_lip.is_empty() and (allowed_o3_lips.is_empty() or allowed_o3_lips.has(req_lip)):
		for lc: Dictionary in CosmeticsV7.OPTION3_LIP_COLORS:
			if str(lc["id"]) == req_lip:
				picked_lip = lc
				break
	if picked_lip.is_empty():
		var lip_items: Array = []
		for lc: Dictionary in CosmeticsV7.OPTION3_LIP_COLORS:
			var lcid := str(lc["id"])
			if not allowed_o3_lips.is_empty() and not allowed_o3_lips.has(lcid):
				continue
			var w := 18 if pref_sex_lips.has(lcid) else 10
			lip_items.append({"id": lcid, "lip": str(lc["lip"]), "w": w})
		picked_lip = _pick_weighted_dict(lip_items, "w", "%s|opt3|lip_color" % master_key)
	var lip_color_id := str(picked_lip.get("id", "natural_warm"))
	var opt3_lip_hex := str(picked_lip.get("lip", "#c9886a"))

	# 10. Orthogonal Beard (strictly 0% for child and non-dwarven female!)
	var opt3_beard_id := "none"
	var o3_cohort_beard_ok := bool(cohort_rule.get("beard_allowed", true))
	var o3_female_races: Array = sex_rule.get("beard_allowed_parent_races", []) as Array
	var o3_sex_beard_ok := bool(sex_rule.get("beard_allowed", false)) or o3_female_races.has(parent_race_id)
	if o3_cohort_beard_ok and o3_sex_beard_ok:
		var allowed_o3_beards: Array = cohort_rule.get("allowed_option3_beard_ids", []) as Array
		var pref_o3_beards: Array = cohort_rule.get("preferred_option3_beard_ids", []) as Array
		var beard_items: Array = []
		for bdid_v: Variant in CosmeticsV7.OPTION3_BEARDS.keys():
			var bdid := str(bdid_v)
			if not allowed_o3_beards.is_empty() and not allowed_o3_beards.has(bdid):
				continue
			var w := 10
			if is_female:
				w = 60 if bdid == "none" else (14 if bdid == "dwarven_twin_braid" else 4)
			elif is_dwarf:
				if bdid == "none": w = 2
				elif bdid in ["dwarven_twin_braid", "ranger_beard", "sage_long", "short_full"]: w = 28
			elif is_elf:
				w = 60 if bdid == "none" else 3
			else:
				if bdid == "none": w = 28
				elif bdid in ["light_stubble", "short_full", "trimmed_goatee"]: w = 16
			if pref_o3_beards.has(bdid):
				w += 14
			beard_items.append({"id": bdid, "w": w})
		if not beard_items.is_empty():
			opt3_beard_id = str(_pick_weighted_dict(beard_items, "w", "%s|opt3|beard" % master_key).get("id", "none"))

	return {
		"sex": gender,
		"gender": gender,
		"ageCohort": age_cohort,
		"faceShapeId": face_shape_id,
		"hairstyleId": hairstyle_id,
		"hairColorId": hair_color_id,
		"hairColorHex": opt3_hair_hex,
		"eyeShapeId": opt3_eye_id,
		"irisColorId": iris_color_id,
		"eyeIrisHex": opt3_iris_hex,
		"eyebrowId": opt3_brow_id,
		"noseStyleId": opt3_nose_id,
		"mouthStyleId": opt3_mouth_id,
		"lipColorId": lip_color_id,
		"lipColorHex": opt3_lip_hex,
		"beardId": opt3_beard_id,
		"skinToneHex": skin_tone_hex,
		"pointedEars": is_elf or face_shape_id == "elven_tapered",
		"expressionId": "neutral",
		"blinkStage": 0,
	}


func is_v7_preset_allowed(item_id: String, race_id: String, sex_id: String, age_cohort_id: String) -> bool:
	_ensure_catalogs_loaded()
	if not PopulationRegistryScript.is_pure_human_race(race_id):
		return false
	var clean_id: String = item_id.strip_edges()
	if clean_id.is_empty() or not _v7_preset_index.has(clean_id):
		return false
	var entry: Dictionary = _v7_preset_index[clean_id] as Dictionary
	return PopulationRegistryScript._is_v7_preset_entry_allowed(
		entry, race_id, sex_id, age_cohort_id, str(entry.get("_pool_key", ""))
	)


func get_v7_pure_human_presets_for(
	race_id: String,
	sex_id: String,
	age_cohort_id: String,
	kind: String = ""
) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if not PopulationRegistryScript.is_pure_human_race(race_id):
		return out
	_ensure_catalogs_loaded()
	var clean_kind: String = kind.strip_edges().to_lower()
	var target_pools: Array[String] = []
	var slot_filter := ""
	if clean_kind.is_empty() or clean_kind == "all":
		target_pools = PopulationRegistryScript.V7_PRESET_POOL_KEYS.duplicate()
	elif PopulationRegistryScript.V7_PRESET_KIND_ALIASES.has(clean_kind):
		target_pools.append(str(PopulationRegistryScript.V7_PRESET_KIND_ALIASES[clean_kind]))
	else:
		target_pools = PopulationRegistryScript.V7_PRESET_POOL_KEYS.duplicate()
		slot_filter = clean_kind
	for pool_key: String in target_pools:
		var bucket: Array = _v7_presets_by_pool.get(pool_key, []) as Array
		for entry_v: Variant in bucket:
			var entry: Dictionary = entry_v as Dictionary
			if not slot_filter.is_empty() and str(entry.get("slot", "")).strip_edges().to_lower() != slot_filter:
				continue
			if PopulationRegistryScript._is_v7_preset_entry_allowed(entry, race_id, sex_id, age_cohort_id, pool_key):
				var copy: Dictionary = entry.duplicate(true)
				copy.erase("_pool_key")
				out.append(copy)
	return out


func resolve_v7_pure_human_preset_bundle(
	master_key: String,
	race_id: String,
	sex_id: String,
	age_cohort_id: String,
	role: String,
	spec: Dictionary = {}
) -> Dictionary:
	var empty_bundle: Dictionary = {
		"eligible": false,
		"hair_preset_id": "",
		"facial_hair_preset_id": "",
		"face_preset_ids": {},
		"cohort_garment_ids": [],
		"traveler_wearable_id": "",
		"traveler_wearable_ids": [],
	}
	# IRON RULE: Non-human species NEVER touch V7-PRESET-01..04 or COMMON-14 pools.
	if not PopulationRegistryScript.is_pure_human_race(race_id):
		return empty_bundle
	_ensure_catalogs_loaded()

	var hair_candidates := get_v7_pure_human_presets_for(race_id, sex_id, age_cohort_id, "hairstyle")
	var req_hair := str(spec.get("v7_hair_preset_id", "")).strip_edges()
	var hair_preset_id := ""
	if not req_hair.is_empty() and is_v7_preset_allowed(req_hair, race_id, sex_id, age_cohort_id):
		var req_hair_entry: Dictionary = _v7_preset_index.get(req_hair, {}) as Dictionary
		if str(req_hair_entry.get("_pool_key", "")) == "hair_presets" and str(req_hair_entry.get("slot", "")) == "hairstyle":
			hair_preset_id = req_hair
	if hair_preset_id.is_empty() and not hair_candidates.is_empty():
		var h_idx := _hash_range_int("%s|v7ph|hair" % master_key, 0, hair_candidates.size() - 1)
		hair_preset_id = str(hair_candidates[h_idx].get("id", ""))

	var facial_hair_preset_id := ""
	if age_cohort_id != "child" and sex_id == "male":
		var fh_candidates := get_v7_pure_human_presets_for(race_id, sex_id, age_cohort_id, "facial_hair")
		var req_fh := str(spec.get("v7_facial_hair_preset_id", "")).strip_edges()
		if not req_fh.is_empty() and is_v7_preset_allowed(req_fh, race_id, sex_id, age_cohort_id):
			var req_fh_entry: Dictionary = _v7_preset_index.get(req_fh, {}) as Dictionary
			if str(req_fh_entry.get("_pool_key", "")) == "hair_presets" and str(req_fh_entry.get("slot", "")) == "facial_hair":
				facial_hair_preset_id = req_fh
		if facial_hair_preset_id.is_empty() and not fh_candidates.is_empty() and _hash_range_int("%s|v7ph|fh_wear" % master_key, 0, 99) < 42:
			var fh_idx := _hash_range_int("%s|v7ph|fh" % master_key, 0, fh_candidates.size() - 1)
			facial_hair_preset_id = str(fh_candidates[fh_idx].get("id", ""))

	var face_preset_ids := {}
	for f_slot: String in ["face_shape", "eyebrow", "eye_style", "nose", "mouth"]:
		var f_candidates := get_v7_pure_human_presets_for(race_id, sex_id, age_cohort_id, f_slot)
		if not f_candidates.is_empty():
			var f_idx := _hash_range_int("%s|v7ph|face|%s" % [master_key, f_slot], 0, f_candidates.size() - 1)
			face_preset_ids[f_slot] = str(f_candidates[f_idx].get("id", ""))

	var cohort_garment_ids: Array[String] = []
	var cohort_pool_kind := ""
	if age_cohort_id == "child":
		cohort_pool_kind = "child_garments"
	elif age_cohort_id == "middle_aged" or age_cohort_id == "elder":
		cohort_pool_kind = "elder_garments"
	if not cohort_pool_kind.is_empty():
		var cg_candidates := get_v7_pure_human_presets_for(race_id, sex_id, age_cohort_id, cohort_pool_kind)
		var cg_by_slot: Dictionary = {}
		for cg: Dictionary in cg_candidates:
			var cg_slot := str(cg.get("slot", ""))
			if not cg_by_slot.has(cg_slot):
				cg_by_slot[cg_slot] = []
			(cg_by_slot[cg_slot] as Array).append(str(cg.get("id", "")))
		var cg_slots: Array = cg_by_slot.keys()
		cg_slots.sort()
		for cg_slot_v: Variant in cg_slots:
			var cg_slot_s := str(cg_slot_v)
			var ids_in_slot: Array = cg_by_slot[cg_slot_s] as Array
			if not ids_in_slot.is_empty():
				var pick_cg := _hash_range_int("%s|v7ph|cg|%s" % [master_key, cg_slot_s], 0, ids_in_slot.size() - 1)
				cohort_garment_ids.append(str(ids_in_slot[pick_cg]))

	var traveler_wearable_ids: Array[String] = []
	var traveler_wearable_id := ""
	var req_tr := str(spec.get("v7_traveler_wearable_id", "")).strip_edges()
	if not req_tr.is_empty() and is_v7_preset_allowed(req_tr, race_id, sex_id, age_cohort_id):
		var req_tr_entry: Dictionary = _v7_preset_index.get(req_tr, {}) as Dictionary
		if str(req_tr_entry.get("_pool_key", "")) == "common_traveler_wearables":
			traveler_wearable_id = req_tr
			traveler_wearable_ids.append(req_tr)
	if traveler_wearable_id.is_empty():
		var role_low := role.strip_edges().to_lower()
		var wear_pct := 78 if TRAVELER_WEARABLE_ROLES.has(role_low) else 32
		if age_cohort_id == "child":
			wear_pct = 38
		if _hash_range_int("%s|v7ph|tr_wear" % master_key, 0, 99) < wear_pct:
			var tr_all := get_v7_pure_human_presets_for(race_id, sex_id, age_cohort_id, "common_traveler_wearables")
			var tr_wearables: Array[Dictionary] = []
			for tr_entry: Dictionary in tr_all:
				if not TRAVELER_WEARABLE_EXCLUDED_CATEGORIES.has(str(tr_entry.get("category", ""))):
					tr_wearables.append(tr_entry)
			if not tr_wearables.is_empty():
				var tr_idx := _hash_range_int("%s|v7ph|tr_pick" % master_key, 0, tr_wearables.size() - 1)
				traveler_wearable_id = str(tr_wearables[tr_idx].get("id", ""))
				if not traveler_wearable_id.is_empty():
					traveler_wearable_ids.append(traveler_wearable_id)

	return {
		"eligible": true,
		"hair_preset_id": hair_preset_id,
		"facial_hair_preset_id": facial_hair_preset_id,
		"face_preset_ids": face_preset_ids,
		"cohort_garment_ids": cohort_garment_ids,
		"traveler_wearable_id": traveler_wearable_id,
		"traveler_wearable_ids": traveler_wearable_ids,
	}


func build_npc_option3_cosmetic_preview(identity: Dictionary) -> Dictionary:
	var presets: Dictionary = identity.get("option3_presets", {}) as Dictionary
	if presets.is_empty():
		return {"ok": false, "error": "missing_option3_presets"}
	var opt3_recipe: Dictionary = {
		"faceStyle": CosmeticsV7.V7_OPTION3_STYLE,
		"raceId": str(identity.get("race_id", "")),
		"skinToneHex": str(presets.get("skinToneHex", identity.get("skin_tone_hex", "#dfb18b"))),
		"hairColorHex": str(presets.get("hairColorHex", identity.get("hair_color_hex", "#663c26"))),
		"eyeIrisHex": str(presets.get("eyeIrisHex", identity.get("eye_iris_hex", "#3882c6"))),
		"lipColorHex": str(presets.get("lipColorHex", "#c9886a")),
		"earHornAttachmentId": str(identity.get("ear_horn_attachment_id", "")),
		"tattooScarId": identity.get("surface_mark_id", null),
		"faceAccessoryId": identity.get("face_accessory_3d_id", null),
		"option3Presets": presets.duplicate(true),
	}
	return _cosmetics_v7.prepare(opt3_recipe)


## Mounts the canonical V7 Option-3 1.25 cm voxel head (recessed 1v Option-B
## blinking eyes, warm sub-chin/upper-neck AO, hair-harmonized eyebrows, 90-deg
## sculpted nose, Option-A fuller layered hair in all coexistence variants, and
## sex/cohort-gated sculpted beard) directly onto any live `AvatarRig`.
func mount_v7_option3_head_on_rig(
	avatar_rig: AvatarRig,
	identity_or_appearance: Dictionary,
	blink_stage: int = 0,
	expression_id: String = "neutral"
) -> Dictionary:
	if avatar_rig == null or not is_instance_valid(avatar_rig) or avatar_rig.skeleton == null:
		return {"ok": false, "error": "invalid_avatar_rig"}
	var presets: Dictionary = (identity_or_appearance.get("option3_presets", {}) as Dictionary).duplicate(true)
	var race_id: String = str(identity_or_appearance.get("race_id", identity_or_appearance.get("raceId", "")))
	var sex_s: String = str(identity_or_appearance.get("sex", "male")).strip_edges().to_lower()
	var cohort_s: String = str(identity_or_appearance.get("age_cohort", identity_or_appearance.get("ageCohort", "adult"))).strip_edges().to_lower()
	var beard_allowed: bool = cohort_s != "child" and (sex_s == "male" or race_id.contains("dwarf"))
	if not beard_allowed:
		presets["beardId"] = "none"
	var clamped_blink: int = clampi(blink_stage, 0, 3)
	var norm_expr: String = FacialChannelsScript.normalize_option3_expression(expression_id)
	presets["blinkStage"] = clamped_blink
	presets["expressionId"] = norm_expr

	var skin_hex: String = str(presets.get("skinToneHex", identity_or_appearance.get("skin_tone_hex", "#dfb18b")))
	var hair_hex: String = str(presets.get("hairColorHex", identity_or_appearance.get("hair_color_hex", "#663c26")))
	var iris_hex: String = str(presets.get("eyeIrisHex", identity_or_appearance.get("eye_iris_hex", "#3882c6")))
	var lip_hex: String = str(presets.get("lipColorHex", identity_or_appearance.get("lip_color_hex", "#c9886a")))
	var opt3_recipe: Dictionary = {
		"faceStyle": CosmeticsV7.V7_OPTION3_STYLE,
		"raceId": race_id,
		"sex": sex_s,
		"ageCohort": cohort_s,
		"skinToneHex": skin_hex,
		"hairColorHex": hair_hex,
		"eyeIrisHex": iris_hex,
		"lipColorHex": lip_hex,
		"expressionId": norm_expr,
		"blinkStage": clamped_blink,
		"earHornAttachmentId": str(identity_or_appearance.get("ear_horn_attachment_id", "")),
		"tattooScarId": identity_or_appearance.get("surface_mark_id", null),
		"faceAccessoryId": identity_or_appearance.get("face_accessory_3d_id", null),
		"option3Presets": presets,
	}
	var prepared: Dictionary = _cosmetics_v7.prepare(opt3_recipe)
	if not bool(prepared.get("ok", false)):
		return prepared

	var chin_y: float = 1.565
	var head_idx: int = avatar_rig.skeleton.find_bone("head")
	if head_idx >= 0:
		chin_y = avatar_rig.skeleton.get_bone_global_rest(head_idx).origin.y + 0.032

	var saved_hair_id: String = str(identity_or_appearance.get("hairstyle_id", presets.get("hairstyleId", "")))
	var applied: Dictionary = _cosmetics_v7.apply_to(avatar_rig, opt3_recipe, prepared, chin_y)
	if not saved_hair_id.is_empty():
		avatar_rig.set_saved_hairstyle_id(saved_hair_id)

	var sample: Dictionary = FacialChannelsScript.sample_option3_expression(norm_expr, 0.0, float(clamped_blink) / 3.0)
	FacialChannelsScript.apply_option3_expression_to_skeleton(avatar_rig.skeleton, sample)

	avatar_rig.set_meta("canonical_character_style", CANONICAL_STYLE_ID)
	avatar_rig.set_meta("v7_single_standard", true)
	avatar_rig.set_meta("v7_option3_head_mounted", true)
	avatar_rig.set_meta("v7_option_b_blink", true)
	avatar_rig.set_meta("v7_sub_chin_ao", true)
	avatar_rig.set_meta("v7_blink_stage", clamped_blink)
	avatar_rig.set_meta("v7_blink_mode", str(sample.get("blink_mode", "open")))
	applied["style_id"] = CANONICAL_STYLE_ID
	applied["option_b_blink"] = true
	applied["sub_chin_ao"] = true
	applied["blink_mode"] = str(sample.get("blink_mode", "open"))
	return applied


## Drives live Option-B skin-eyelid shutter blink (stages 0..3) on a projected NPC.
func apply_npc_option_b_blink(npc_id: String, blink_stage: int, expression_id: String = "neutral") -> Dictionary:
	if not _actors.has(npc_id):
		return {"ok": false, "reason": "unknown_npc"}
	var actor: Dictionary = _actors[npc_id] as Dictionary
	var rig: AvatarRig = actor.get("avatar_rig", null) as AvatarRig
	var identity: Dictionary = actor.get("identity", {}) as Dictionary
	var res: Dictionary = mount_v7_option3_head_on_rig(rig, identity, blink_stage, expression_id)
	if bool(res.get("ok", false)):
		actor["v7_head_report"] = res
		var host: Node3D = actor.get("host_node", null) as Node3D
		if host != null and is_instance_valid(host):
			host.set_meta("v7_blink_stage", clampi(blink_stage, 0, 3))
			host.set_meta("v7_blink_mode", str(res.get("blink_mode", "open")))
	return res


# ============================================================================
# Authoritative 3D Projection (AvatarRig v2 + CharacterAssembler + Hub Sync)
# ============================================================================

func project_npc_actor(
	npc_id: String,
	host_node: Node3D,
	spec_or_identity: Dictionary,
	options: Dictionary = {}
) -> Dictionary:
	_ensure_catalogs_loaded()
	if host_node == null or not is_instance_valid(host_node):
		return {"ok": false, "reason": "invalid_host_node", "npc_id": npc_id}

	var stable_id: String = npc_id.strip_edges()
	if stable_id.is_empty():
		stable_id = _extract_stable_id(spec_or_identity)

	if _actors.has(stable_id):
		teardown_npc(stable_id)

	var identity: Dictionary = {}
	if spec_or_identity.has("appearance_recipe") and spec_or_identity.has("garment_pieces"):
		identity = spec_or_identity.duplicate(true)
	elif _identities.has(stable_id) and not bool(options.get("force_recompute", false)):
		identity = (_identities[stable_id] as Dictionary).duplicate(true)
	else:
		var spec_copy: Dictionary = spec_or_identity.duplicate(true)
		spec_copy["id"] = stable_id
		identity = resolve_npc_identity(spec_copy, int(options.get("world_seed", -1)), 0)
	_identities[stable_id] = identity
	if identity.get("world_seed") == _world_seed:
		_outfits.remember(identity)

	# Mount modular v2 visual root under host_node
	var visual_root: Node3D = Node3D.new()
	visual_root.name = "NpcAppearanceV2Root"
	host_node.add_child(visual_root)

	var avatar_rig: AvatarRig = AvatarRig.new()
	avatar_rig.name = "NpcAvatarRigV2"
	visual_root.add_child(avatar_rig)
	var rig_profile_id: String = str(identity.get("rig_profile_id", "standard"))
	var rig_init: Dictionary = avatar_rig.initialize_rig_v2(
		rig_profile_id,
		{
			"include_facial_bones": true,
			"include_split_skirt_bones": true,
			"enable_motion_v2": false,
		}
	)
	if not bool(rig_init.get("ok", false)):
		avatar_rig.initialize_rig_v2(
			"standard",
			{
				"include_facial_bones": true,
				"include_split_skirt_bones": true,
				"enable_motion_v2": false,
			}
		)

	apply_demographic_rig_scale(avatar_rig, identity, false)

	var palette_overrides: Dictionary = (identity.get("palette_overrides", {}) as Dictionary).duplicate(true)
	var v7_head_report: Dictionary = mount_v7_option3_head_on_rig(avatar_rig, identity, 0, "neutral")
	var body_probes: Dictionary = {}
	var face_nodes: Dictionary = {}
	var hair_nodes: Dictionary = {}
	var face_part: Node3D = avatar_rig.get_modular_part("face")
	if face_part != null:
		face_nodes["v7_face"] = face_part
	var hair_part: Node3D = avatar_rig.get_modular_part("hair")
	if hair_part != null:
		hair_nodes["v7_hair"] = hair_part
	var beard_part: Node3D = avatar_rig.get_modular_part("beard")
	if beard_part != null:
		face_nodes["v7_beard"] = beard_part

	var assembler: CharacterAssembler = CharacterAssembler.new()
	assembler.name = "NpcCharacterAssembler"
	visual_root.add_child(assembler)
	var bind_res: Dictionary = assembler.bind_avatar(avatar_rig, null, stable_id)
	if not bool(bind_res.get("ok", false)):
		teardown_npc(stable_id)
		return {"ok": false, "reason": "assembler_bind_failed", "npc_id": stable_id}

	avatar_rig.set_palette_overrides(palette_overrides, true)
	assembler.set_actor_palette(palette_overrides)

	var actor: Dictionary = {
		"npc_id": stable_id,
		"host_node": host_node,
		"visual_root": visual_root,
		"avatar_rig": avatar_rig,
		"assembler": assembler,
		"wearable_fitter": assembler.wearable_fitter,
		"identity": identity,
		"palette_overrides": palette_overrides,
		"body_probes": body_probes,
		"face_nodes": face_nodes,
		"hair_nodes": hair_nodes,
		"v7_head_report": v7_head_report,
		"mounted_items": {}, # item_instance_id -> metadata dict
		"mounted_weapons": {}, # weapon_slot -> metadata dict
		"item_durability": {}, # item_instance_id -> {current, max, garment_id, host_slot}
		"broken_items": {}, # item_instance_id -> break record
		"damaged_slots": {}, # host_slot -> break record
		"purchase_history": [],
		"gift_history": [],
		"hub_synced": false,
		"hub_loadout_revision": 0,
		"event_seq": 0,
		"visual_signature": str(identity.get("visual_signature", "")),
	}
	_actors[stable_id] = actor
	_prepare_fitted_body(actor)

	# CharacterSaveAdapter restores inventory and equipped instances before
	# projection. Replaying that snapshot must never grant or equip again.
	var restored_hub: Dictionary = {}
	if _is_hub_ready() and options.get("restore_projection", false):
		restored_hub = _subsystem_hub.call("get_character_appearance", stable_id)
	elif _is_hub_ready():
		var reg_res: Dictionary = _register_actor_in_hub(actor)
		actor["hub_synced"] = bool(reg_res.get("ok", false))
		actor["hub_loadout_revision"] = int(reg_res.get("loadout_revision", 0))

	# Mount every modular garment piece through 2PC (Hub + CharacterAssembler)
	var garment_pieces: Array = identity.get("garment_pieces", []) as Array
	var mounted_count: int = 0
	var mount_errors: Array[String] = []
	for idx: int in range(garment_pieces.size()):
		var piece: Dictionary = garment_pieces[idx] as Dictionary
		var gid: String = str(piece.get("garment_id", "")).strip_edges()
		if gid.is_empty():
			continue
		var inst_id: String = "inst_%s_%02d_%s" % [
			_sanitize_slug(stable_id, "npc"),
			idx + 1,
			_sanitize_slug(gid, "garment").left(36),
		]
		var m_res: Dictionary = _mount_garment_atomic(actor, {
			"item_instance_id": inst_id,
			"garment_id": gid,
			"host_slot": str(piece.get("host_slot", "upper_outfit")),
			"mount_slots": piece.get("mount_slots", ["outer_top"]),
			"layer": int(piece.get("layer", 2)),
			"pinned": bool(piece.get("pinned", false)),
			"source": str(piece.get("source", "initial_loadout")),
			"allow_replace": true,
			"max_durability": 100,
		})
		if bool(m_res.get("ok", false)):
			mounted_count += 1
		else:
			mount_errors.append("%s:%s(%s)" % [gid, str(m_res.get("reason", "mount_failed")), str(m_res.get("error", ""))])

	# Mount pinned/initial weapons cleanly on grip.R / grip.L
	var weapon_pieces: Array = identity.get("weapon_pieces", []) as Array
	for wp_raw: Variant in weapon_pieces:
		if not (wp_raw is Dictionary):
			continue
		var wp: Dictionary = wp_raw as Dictionary
		_mount_weapon_on_socket(
			actor,
			str(wp.get("item_id", "")),
			str(wp.get("weapon_slot", "main_hand")),
			str(wp.get("socket_id", "grip.R")),
			bool(wp.get("pinned", false)),
			100
		)

	actor["mount_errors"] = mount_errors
	if restored_hub.get("ok", false):
		actor.hub_synced = true
		actor.hub_loadout_revision = int(restored_hub.loadout_revision)
	_refresh_actor_metadata(actor)

	return {
		"ok": mounted_count >= 1,
		"npc_id": stable_id,
		"identity": identity,
		"avatar_rig": avatar_rig,
		"assembler": assembler,
		"wearable_fitter": assembler.wearable_fitter,
		"mounted_count": mounted_count,
		"mount_errors": mount_errors,
		"hub_synced": bool(actor.get("hub_synced", false)),
		"visual_signature": str(actor.get("visual_signature", "")),
		"has_chancellor_surcoat": bool(get_npc_loadout_summary(stable_id).get("has_chancellor_surcoat", false)),
	}


# ============================================================================
# Live Equipment Lifecycle Events: purchase, gift, unequip, replace, break
# ============================================================================

func on_npc_equipment_event(
	npc_id: String,
	event_type: String,
	payload: Dictionary = {}
) -> Dictionary:
	var stable_id: String = npc_id.strip_edges()
	var ev: String = event_type.strip_edges().to_lower()
	if not _actors.has(stable_id):
		return {
			"ok": false,
			"reason": "unknown_npc_actor",
			"npc_id": stable_id,
			"event_type": ev,
		}
	var actor: Dictionary = _actors[stable_id] as Dictionary
	actor["event_seq"] = int(actor.get("event_seq", 0)) + 1
	if ev in ["gift", "purchase", "replace"]:
		var id := str(payload.get("new_garment_id", payload.get("garment_id", payload.get("item_id", ""))))
		if Wardrobe.has_item(id):
			payload = payload.duplicate(true)
			var old: Dictionary = actor.mounted_items.get(payload.get("old_item_instance_id", ""), {})
			# The old progression API can explicitly swap two foundation garments.
			# It cannot use this route for a new slot or an indexed accessory.
			if ev == "replace" and not old.is_empty() and old.source != Outfit.SOURCE and _cultural_base_slots.get(id) == old.host_slot and old.host_slot in ["upper_outfit", "lower_outfit", "footwear_shoes"]:
				payload["_outfit_source"] = "cultural_outfit"
			else:
				var fit := Wardrobe.inspect_fit(actor.identity.race_id, id, str(payload.get("host_slot", "")))
				if not fit.ok:
					return {"ok": false, "reason": fit.reason, "npc_id": stable_id, "event_type": ev}
				payload["_outfit_source"] = Outfit.SOURCE
				payload["host_slot"] = fit.host_slot
				payload["mount_slots"] = fit.mount_slots
				payload["layer"] = fit.layer

	var result: Dictionary
	match ev:
		"purchase":
			result = _handle_purchase_or_gift(actor, "purchase", payload)
		"gift":
			result = _handle_purchase_or_gift(actor, "gift", payload)
		"unequip":
			result = _handle_unequip(actor, payload)
		"replace":
			result = _handle_replace(actor, payload)
		"break":
			result = _handle_break(actor, payload)
		_:
			return {
				"ok": false,
				"reason": "unsupported_equipment_event",
				"npc_id": stable_id,
				"event_type": ev,
			}
	if result.get("ok", false):
		var pieces: Array[Dictionary] = []
		for item: Dictionary in actor.mounted_items.values():
			pieces.append(_normalize_piece_spec(item.garment_id, item.host_slot, item.mount_slots, item.layer, item.pinned, item.source))
		actor.identity.garment_pieces = pieces
		_outfits.remember(actor.identity)
	return result


func _handle_purchase_or_gift(
	actor: Dictionary,
	event_type: String,
	payload: Dictionary
) -> Dictionary:
	var npc_id: String = str(actor.get("npc_id", ""))
	var item_id: String = str(payload.get("garment_id", payload.get("item_id", ""))).strip_edges()
	if item_id.is_empty():
		return {"ok": false, "reason": "empty_item_id", "npc_id": npc_id, "event_type": event_type}

	var is_weapon: bool = bool(payload.get("is_weapon", false)) or _looks_like_weapon(item_id, str(payload.get("slot", "")))
	if is_weapon:
		var w_slot: String = str(payload.get("weapon_slot", payload.get("slot", "main_hand"))).strip_edges().to_lower()
		var socket_id: String = "grip.L" if w_slot == "off_hand" else "grip.R"
		var w_res: Dictionary = _mount_weapon_on_socket(
			actor,
			item_id,
			w_slot,
			socket_id,
			false,
			int(payload.get("max_durability", 100))
		)
		if bool(w_res.get("ok", false)):
			_record_provenance(actor, event_type, item_id, str(w_res.get("item_instance_id", "")), payload)
			_refresh_actor_metadata(actor)
		w_res["event_type"] = event_type
		w_res["npc_id"] = npc_id
		w_res["loadout_summary"] = get_npc_loadout_summary(npc_id)
		return w_res

	var inferred: Dictionary = _infer_garment_slots(item_id)
	var host_slot: String = str(payload.get("host_slot", "")).strip_edges()
	if host_slot.is_empty():
		var legacy_slot: String = str(payload.get("slot", "")).strip_edges()
		if not legacy_slot.is_empty():
			var mapped: Dictionary = _map_legacy_slot_to_v2(legacy_slot, item_id)
			host_slot = str(mapped["host_slot"])
			if not payload.has("mount_slots"):
				inferred["mount_slots"] = mapped["mount_slots"]
			if not payload.has("layer"):
				inferred["layer"] = mapped["layer"]
		else:
			host_slot = str(inferred["host_slot"])
	var mount_slots: Array = (payload.get("mount_slots", inferred["mount_slots"]) as Array)
	var layer: int = int(payload.get("layer", inferred["layer"]))
	var inst_id: String = str(payload.get("item_instance_id", "")).strip_edges()
	if inst_id.is_empty():
		inst_id = "inst_%s_%s_%d_%s" % [
			_sanitize_slug(npc_id, "npc"),
			event_type,
			int(actor.get("event_seq", 1)),
			_sanitize_slug(item_id, "item").left(28),
		]

	# Protect named NPC pinned story items from silent displacement unless explicitly allowed
	var conflict_pinned: Dictionary = _find_conflicting_pinned_item(actor, mount_slots, layer)
	if not conflict_pinned.is_empty() and not bool(payload.get("force_override_story_pin", false)):
		return {
			"ok": false,
			"reason": "story_pin_protected",
			"npc_id": npc_id,
			"event_type": event_type,
			"protected_garment_id": str(conflict_pinned.get("garment_id", "")),
		}

	var mount_res: Dictionary = _mount_garment_atomic(actor, {
		"item_instance_id": inst_id,
		"garment_id": item_id,
		"host_slot": host_slot,
		"mount_slots": mount_slots,
		"layer": layer,
		"pinned": false,
		"source": payload.get("_outfit_source", event_type),
		"allow_replace": true,
		"dye_override": payload.get("dye_override", {}),
		"max_durability": int(payload.get("max_durability", 100)),
	})
	if not bool(mount_res.get("ok", false)):
		mount_res["event_type"] = event_type
		mount_res["npc_id"] = npc_id
		return mount_res

	# Clear damaged marker for the re-equipped slot
	var damaged_slots: Dictionary = actor.get("damaged_slots", {}) as Dictionary
	damaged_slots.erase(host_slot)

	_record_provenance(actor, event_type, item_id, inst_id, payload)
	_refresh_actor_metadata(actor)

	return {
		"ok": true,
		"event_type": event_type,
		"npc_id": npc_id,
		"item_instance_id": inst_id,
		"garment_id": item_id,
		"host_slot": host_slot,
		"mount_slots": mount_slots.duplicate(),
		"layer": layer,
		"replaced_item_ids": mount_res.get("replaced_item_ids", []),
		"hub_loadout_revision": int(actor.get("hub_loadout_revision", 0)),
		"loadout_summary": get_npc_loadout_summary(npc_id),
	}


func _handle_unequip(actor: Dictionary, payload: Dictionary) -> Dictionary:
	var npc_id: String = str(actor.get("npc_id", ""))
	var weapon_slot: String = str(payload.get("weapon_slot", "")).strip_edges().to_lower()
	if weapon_slot.is_empty():
		var slot_hint: String = str(payload.get("slot", "")).strip_edges().to_lower()
		if slot_hint == "main_hand" or slot_hint == "off_hand":
			weapon_slot = slot_hint
	if not weapon_slot.is_empty():
		var w_removed: Dictionary = _unmount_weapon_on_socket(
			actor,
			weapon_slot,
			bool(payload.get("force_override_story_pin", false))
		)
		if bool(w_removed.get("ok", false)):
			_refresh_actor_metadata(actor)
		w_removed["event_type"] = "unequip"
		w_removed["npc_id"] = npc_id
		w_removed["loadout_summary"] = get_npc_loadout_summary(npc_id)
		return w_removed

	var target: Dictionary = _resolve_mounted_item_target(actor, payload)
	if target.is_empty():
		return {
			"ok": false,
			"reason": "mounted_item_not_found",
			"npc_id": npc_id,
			"event_type": "unequip",
		}
	if bool(target.get("pinned", false)) and not bool(payload.get("force_override_story_pin", false)):
		return {
			"ok": false,
			"reason": "story_pin_protected",
			"npc_id": npc_id,
			"event_type": "unequip",
			"protected_garment_id": str(target.get("garment_id", "")),
		}

	var inst_id: String = str(target.get("item_instance_id", ""))
	var un_res: Dictionary = _unmount_garment_atomic(actor, inst_id)
	if not bool(un_res.get("ok", false)):
		un_res["event_type"] = "unequip"
		un_res["npc_id"] = npc_id
		return un_res

	_refresh_actor_metadata(actor)
	return {
		"ok": true,
		"event_type": "unequip",
		"npc_id": npc_id,
		"unequipped_instance_id": inst_id,
		"unequipped_garment_id": str(target.get("garment_id", "")),
		"host_slot": str(target.get("host_slot", "")),
		"restored_body_regions": un_res.get("restored_body_regions", []),
		"hair_state": un_res.get("hair_state", {}),
		"hub_loadout_revision": int(actor.get("hub_loadout_revision", 0)),
		"loadout_summary": get_npc_loadout_summary(npc_id),
	}


func _handle_replace(actor: Dictionary, payload: Dictionary) -> Dictionary:
	var npc_id: String = str(actor.get("npc_id", ""))
	var new_item_id: String = str(payload.get("new_garment_id", payload.get("garment_id", payload.get("item_id", "")))).strip_edges()
	if new_item_id.is_empty():
		return {"ok": false, "reason": "empty_replacement_item_id", "npc_id": npc_id, "event_type": "replace"}

	var is_weapon: bool = bool(payload.get("is_weapon", false)) or _looks_like_weapon(new_item_id, str(payload.get("slot", "")))
	if is_weapon:
		var w_slot: String = str(payload.get("weapon_slot", payload.get("slot", "main_hand"))).strip_edges().to_lower()
		var old_weapons: Dictionary = actor.get("mounted_weapons", {}) as Dictionary
		var prev_id: String = str((old_weapons.get(w_slot, {}) as Dictionary).get("item_id", ""))
		var socket_id: String = "grip.L" if w_slot == "off_hand" else "grip.R"
		var w_res: Dictionary = _mount_weapon_on_socket(
			actor,
			new_item_id,
			w_slot,
			socket_id,
			false,
			int(payload.get("max_durability", 100))
		)
		if bool(w_res.get("ok", false)):
			_refresh_actor_metadata(actor)
		w_res["event_type"] = "replace"
		w_res["npc_id"] = npc_id
		w_res["replaced_item_id"] = prev_id
		w_res["loadout_summary"] = get_npc_loadout_summary(npc_id)
		return w_res

	var inferred: Dictionary = _infer_garment_slots(new_item_id)
	var host_slot: String = str(payload.get("host_slot", "")).strip_edges()
	if host_slot.is_empty():
		var legacy_slot: String = str(payload.get("slot", "")).strip_edges()
		if not legacy_slot.is_empty():
			var mapped: Dictionary = _map_legacy_slot_to_v2(legacy_slot, new_item_id)
			host_slot = str(mapped["host_slot"])
			if not payload.has("mount_slots"):
				inferred["mount_slots"] = mapped["mount_slots"]
			if not payload.has("layer"):
				inferred["layer"] = mapped["layer"]
		else:
			host_slot = str(inferred["host_slot"])
	var mount_slots: Array = (payload.get("mount_slots", inferred["mount_slots"]) as Array)
	var layer: int = int(payload.get("layer", inferred["layer"]))

	# Resolve old item explicitly or by slot/exclusive group occupancy
	var old_target: Dictionary = {}
	if payload.has("old_item_instance_id") or payload.has("old_garment_id"):
		old_target = _resolve_mounted_item_target(actor, {
			"item_instance_id": str(payload.get("old_item_instance_id", "")),
			"garment_id": str(payload.get("old_garment_id", "")),
		})
	else:
		old_target = _find_conflicting_mounted_item(actor, mount_slots, layer)
		if old_target.is_empty():
			old_target = _resolve_mounted_item_target(actor, {"host_slot": host_slot})

	if not old_target.is_empty() and bool(old_target.get("pinned", false)) and not bool(payload.get("force_override_story_pin", false)):
		return {
			"ok": false,
			"reason": "story_pin_protected",
			"npc_id": npc_id,
			"event_type": "replace",
			"protected_garment_id": str(old_target.get("garment_id", "")),
		}

	var new_inst_id: String = str(payload.get("item_instance_id", "")).strip_edges()
	if new_inst_id.is_empty():
		new_inst_id = "inst_%s_replace_%d_%s" % [
			_sanitize_slug(npc_id, "npc"),
			int(actor.get("event_seq", 1)),
			_sanitize_slug(new_item_id, "item").left(28),
		]

	var swap_res: Dictionary = _swap_garment_atomic(
		actor,
		str(old_target.get("item_instance_id", "")),
		{
			"item_instance_id": new_inst_id,
			"garment_id": new_item_id,
			"host_slot": host_slot,
			"mount_slots": mount_slots,
			"layer": layer,
			"pinned": false,
			"source": payload.get("_outfit_source", "replace"),
			"dye_override": payload.get("dye_override", {}),
			"max_durability": int(payload.get("max_durability", 100)),
		}
	)
	if not bool(swap_res.get("ok", false)):
		swap_res["event_type"] = "replace"
		swap_res["npc_id"] = npc_id
		return swap_res

	var damaged_slots: Dictionary = actor.get("damaged_slots", {}) as Dictionary
	damaged_slots.erase(host_slot)
	_refresh_actor_metadata(actor)

	return {
		"ok": true,
		"event_type": "replace",
		"npc_id": npc_id,
		"old_item_instance_id": str(old_target.get("item_instance_id", "")),
		"old_garment_id": str(old_target.get("garment_id", "")),
		"new_item_instance_id": new_inst_id,
		"new_garment_id": new_item_id,
		"host_slot": host_slot,
		"hub_loadout_revision": int(actor.get("hub_loadout_revision", 0)),
		"loadout_summary": get_npc_loadout_summary(npc_id),
	}


func _handle_break(actor: Dictionary, payload: Dictionary) -> Dictionary:
	var npc_id: String = str(actor.get("npc_id", ""))
	var reason: String = str(payload.get("reason", "durability_depleted"))
	var weapon_slot: String = str(payload.get("weapon_slot", "")).strip_edges().to_lower()
	if weapon_slot.is_empty():
		var slot_hint: String = str(payload.get("slot", "")).strip_edges().to_lower()
		if slot_hint == "main_hand" or slot_hint == "off_hand":
			weapon_slot = slot_hint

	if not weapon_slot.is_empty():
		var mounted_weapons: Dictionary = actor.get("mounted_weapons", {}) as Dictionary
		if not mounted_weapons.has(weapon_slot):
			return {"ok": false, "reason": "weapon_slot_empty", "npc_id": npc_id, "event_type": "break"}
		var wrec: Dictionary = mounted_weapons[weapon_slot] as Dictionary
		var w_inst: String = str(wrec.get("item_instance_id", ""))
		var w_id: String = str(wrec.get("item_id", ""))
		var w_un: Dictionary = _unmount_weapon_on_socket(actor, weapon_slot, true)
		if not bool(w_un.get("ok", false)):
			w_un["event_type"] = "break"
			return w_un
		var break_rec: Dictionary = {
			"item_instance_id": w_inst,
			"garment_id": w_id,
			"host_slot": weapon_slot,
			"durability": 0,
			"reason": reason,
			"event_seq": int(actor.get("event_seq", 0)),
		}
		(actor.get("broken_items", {}) as Dictionary)[w_inst] = break_rec
		(actor.get("damaged_slots", {}) as Dictionary)[weapon_slot] = break_rec
		var dur_map: Dictionary = actor.get("item_durability", {}) as Dictionary
		if dur_map.has(w_inst):
			(dur_map[w_inst] as Dictionary)["current"] = 0
		_refresh_actor_metadata(actor)
		return {
			"ok": true,
			"event_type": "break",
			"npc_id": npc_id,
			"broken_instance_id": w_inst,
			"broken_garment_id": w_id,
			"host_slot": weapon_slot,
			"fallback_equipped": false,
			"loadout_summary": get_npc_loadout_summary(npc_id),
		}

	var target: Dictionary = _resolve_mounted_item_target(actor, payload)
	if target.is_empty():
		return {
			"ok": false,
			"reason": "mounted_item_not_found",
			"npc_id": npc_id,
			"event_type": "break",
		}
	if bool(target.get("pinned", false)) and not bool(payload.get("force_override_story_pin", false)):
		return {
			"ok": false,
			"reason": "story_pin_protected",
			"npc_id": npc_id,
			"event_type": "break",
			"protected_garment_id": str(target.get("garment_id", "")),
		}

	var inst_id: String = str(target.get("item_instance_id", ""))
	var gid: String = str(target.get("garment_id", ""))
	var host_slot: String = str(target.get("host_slot", ""))

	var un_res: Dictionary = _unmount_garment_atomic(actor, inst_id)
	if not bool(un_res.get("ok", false)):
		un_res["event_type"] = "break"
		un_res["npc_id"] = npc_id
		return un_res

	var break_record: Dictionary = {
		"item_instance_id": inst_id,
		"garment_id": gid,
		"host_slot": host_slot,
		"durability": 0,
		"reason": reason,
		"event_seq": int(actor.get("event_seq", 0)),
	}
	(actor.get("broken_items", {}) as Dictionary)[inst_id] = break_record
	(actor.get("damaged_slots", {}) as Dictionary)[host_slot] = break_record
	var dur_table: Dictionary = actor.get("item_durability", {}) as Dictionary
	if dur_table.has(inst_id):
		(dur_table[inst_id] as Dictionary)["current"] = 0

	var fallback_equipped: bool = false
	var fallback_inst_id: String = ""
	var fallback_gid: String = str(payload.get("fallback_garment_id", "")).strip_edges()
	if not fallback_gid.is_empty() and not FORBIDDEN_GENERAL_GARMENT_IDS.has(fallback_gid):
		var fb_inf: Dictionary = _infer_garment_slots(fallback_gid)
		fallback_inst_id = "inst_%s_fallback_%d_%s" % [
			_sanitize_slug(npc_id, "npc"),
			int(actor.get("event_seq", 1)),
			_sanitize_slug(fallback_gid, "fallback").left(24),
		]
		var fb_res: Dictionary = _mount_garment_atomic(actor, {
			"item_instance_id": fallback_inst_id,
			"garment_id": fallback_gid,
			"host_slot": str(fb_inf["host_slot"]),
			"mount_slots": fb_inf["mount_slots"],
			"layer": int(fb_inf["layer"]),
			"pinned": false,
			"source": "break_fallback",
			"allow_replace": true,
			"max_durability": 50,
		})
		fallback_equipped = bool(fb_res.get("ok", false))

	_refresh_actor_metadata(actor)

	return {
		"ok": true,
		"event_type": "break",
		"npc_id": npc_id,
		"broken_instance_id": inst_id,
		"broken_garment_id": gid,
		"host_slot": host_slot,
		"restored_body_regions": un_res.get("restored_body_regions", []),
		"hair_state": un_res.get("hair_state", {}),
		"fallback_equipped": fallback_equipped,
		"fallback_instance_id": fallback_inst_id,
		"fallback_garment_id": fallback_gid if fallback_equipped else "",
		"hub_loadout_revision": int(actor.get("hub_loadout_revision", 0)),
		"loadout_summary": get_npc_loadout_summary(npc_id),
	}


# ============================================================================
# Frame Stepping & Zero-Leak Teardown
# ============================================================================

func step_actor(npc_id: String, dt: float, body_vel: Vector3 = Vector3.ZERO, wind_vec: Vector3 = Vector3.ZERO) -> void:
	if not _actors.has(npc_id):
		return
	var actor: Dictionary = _actors[npc_id] as Dictionary
	var assembler: CharacterAssembler = actor.get("assembler", null) as CharacterAssembler
	if assembler != null and is_instance_valid(assembler):
		assembler.step(dt, body_vel, wind_vec)


func teardown_npc(npc_id: String) -> void:
	if not _actors.has(npc_id):
		return
	var actor: Dictionary = _actors[npc_id] as Dictionary
	_actors.erase(npc_id)
	_show_fitted_body(actor, false)
	# Detach instance overrides before releasing either the garment leases
	# or the avatar's material cache. Shared meshes remain immutable.
	if is_instance_valid(actor.get("visual_root")):
		for mesh: MeshInstance3D in actor.visual_root.find_children("*", "MeshInstance3D", true, false):
			mesh.material_override = null
			for surface: int in mesh.get_surface_override_material_count():
				if mesh.get_surface_override_material(surface) != null:
					mesh.set_surface_override_material(surface, null)
			mesh.mesh = null

	var mounted_weapons: Dictionary = actor.get("mounted_weapons", {}) as Dictionary
	for w_raw: Variant in mounted_weapons.values():
		if w_raw is Dictionary:
			var wnode: Variant = (w_raw as Dictionary).get("node", null)
			if wnode is Node and is_instance_valid(wnode):
				var wn: Node = wnode as Node
				if wn.get_parent() != null:
					wn.get_parent().remove_child(wn)
				wn.free()
	mounted_weapons.clear()

	var assembler: CharacterAssembler = actor.get("assembler", null) as CharacterAssembler
	if assembler != null and is_instance_valid(assembler):
		assembler.teardown()
		if assembler.get_parent() != null:
			assembler.get_parent().remove_child(assembler)
		assembler.free()

	var visual_root: Node3D = actor.get("visual_root", null) as Node3D
	if visual_root != null and is_instance_valid(visual_root):
		if visual_root.get_parent() != null:
			visual_root.get_parent().remove_child(visual_root)
		visual_root.free()


func teardown_all() -> void:
	var ids: Array = _actors.keys().duplicate()
	for id_raw: Variant in ids:
		teardown_npc(str(id_raw))
	_actors.clear()
	if _cosmetics_v7 != null:
		_cosmetics_v7._meshes.clear()
	if _armory_hydrator != null:
		_armory_hydrator.clear_cache()
		_armory_hydrator = null


# ============================================================================
# Atomic 2PC Mounting / Swapping / Unmounting (Hub + CharacterAssembler)
# ============================================================================

func _mount_garment_atomic(actor: Dictionary, cfg: Dictionary) -> Dictionary:
	var npc_id: String = str(actor.get("npc_id", ""))
	var inst_id: String = str(cfg.get("item_instance_id", "")).strip_edges()
	var gid: String = str(cfg.get("garment_id", "")).strip_edges()
	var host_slot: String = str(cfg.get("host_slot", "upper_outfit")).strip_edges()
	var mount_slots: Array = (cfg.get("mount_slots", ["outer_top"]) as Array).duplicate()
	var layer: int = clampi(int(cfg.get("layer", 2)), 1, 4)
	var allow_replace: bool = bool(cfg.get("allow_replace", true))
	var dye_override: Dictionary = cfg.get("dye_override", {}) as Dictionary

	var assembler: CharacterAssembler = actor.get("assembler", null) as CharacterAssembler
	if assembler == null or not is_instance_valid(assembler):
		return {"ok": false, "reason": "missing_assembler"}

	var plan: Dictionary = _build_garment_mount_plan(actor, inst_id, gid, host_slot, mount_slots, layer, dye_override, str(cfg.get("source", "")))
	if plan.has("reason"):
		return plan
	var conflict_item: Dictionary = _find_conflicting_mounted_item(actor, mount_slots, layer)
	var replaced_ids: Array[String] = []

	# Phase 1: Rust SeedSubsystemHub 2PC (if bound & synced)
	var hub_tx_id: String = ""
	if _is_hub_ready() and bool(actor.get("hub_synced", false)):
		var actor_identity: Dictionary = actor.get("identity", {}) as Dictionary
		var parent_r: String = str(actor_identity.get("parent_race_id", ""))
		var is_tapered_hub_torso: bool = int(actor_identity.get("height_cm", 176)) < 125 or parent_r == "half_orc" or parent_r == "dwarf"
		var reg_g: Dictionary = _ensure_hub_garment_registered(gid, plan, is_tapered_hub_torso)
		if not bool(reg_g.get("ok", false)):
			return {
				"ok": false,
				"reason": "hub_garment_register_failed",
				"error": str(reg_g.get("error", "")),
			}
		var grant_res: Variant = _subsystem_hub.call("grant_inventory_item_v2", npc_id, {
			"item_instance_id": inst_id,
			"garment_id": gid,
			"owner_actor_id": npc_id,
			"host_slot": host_slot,
			"quantity": 1,
		})
		if grant_res is Dictionary and not bool((grant_res as Dictionary).get("ok", false)):
			return {
				"ok": false,
				"reason": "hub_inventory_grant_failed",
				"error": str((grant_res as Dictionary).get("error", "")),
			}
		_cmd_seq += 1
		var cmd_id: String = "wp_ac28_mount_%d_%s" % [_cmd_seq, _sanitize_slug(inst_id, "item").left(24)]
		var op: Dictionary = {
			"op": "swap" if (not conflict_item.is_empty() and allow_replace) else "equip",
			"item_instance_id": inst_id,
			"target_host_slot": host_slot,
		}
		if str(op["op"]) == "equip":
			op["allow_replace"] = allow_replace
		var prep_hub: Variant = _subsystem_hub.call(
			"prepare_equipment_v2",
			cmd_id,
			npc_id,
			int(actor.get("hub_loadout_revision", 0)),
			op
		)
		if not (prep_hub is Dictionary) or not bool((prep_hub as Dictionary).get("ok", false)):
			return {
				"ok": false,
				"reason": "hub_prepare_failed",
				"error": str((prep_hub as Dictionary).get("error", "unknown")) if prep_hub is Dictionary else "invalid_reply",
			}
		hub_tx_id = str((prep_hub as Dictionary).get("tx_id", ""))

	# Phase 2: Godot CharacterAssembler 2PC
	var gd_ok: bool = false
	var gd_err: String = ""
	if not conflict_item.is_empty() and allow_replace:
		var old_inst: String = str(conflict_item.get("item_instance_id", ""))
		var swap_gd: Dictionary = assembler.swap_garment_plan(plan)
		gd_ok = bool(swap_gd.get("ok", false))
		gd_err = str(swap_gd.get("error", swap_gd.get("detail", "")))
		if gd_ok:
			replaced_ids.append(old_inst)
			(actor.get("mounted_items", {}) as Dictionary).erase(old_inst)
			var rep_raw2: Variant = swap_gd.get("replaced_ids", swap_gd.get("replaced_item_ids", []))
			if rep_raw2 is Array:
				for r2_id: Variant in (rep_raw2 as Array):
					var r2s: String = str(r2_id)
					if not replaced_ids.has(r2s):
						replaced_ids.append(r2s)
					(actor.get("mounted_items", {}) as Dictionary).erase(r2s)
	else:
		var prep_gd: Dictionary = assembler.prepare_equip(plan, allow_replace)
		if bool(prep_gd.get("ok", false)):
			var tx_id: String = str(prep_gd.get("tx_id", ""))
			var commit_gd: Dictionary = assembler.commit_tx(tx_id)
			gd_ok = bool(commit_gd.get("ok", false))
			gd_err = str(commit_gd.get("error", commit_gd.get("detail", "")))
			if gd_ok:
				var rep_raw: Variant = commit_gd.get("replaced_ids", commit_gd.get("replaced_item_ids", []))
				if rep_raw is Array:
					for r_id: Variant in (rep_raw as Array):
						var rs: String = str(r_id)
						replaced_ids.append(rs)
						(actor.get("mounted_items", {}) as Dictionary).erase(rs)
		else:
			gd_err = str(prep_gd.get("error", prep_gd.get("detail", "prepare_failed")))

	if not gd_ok:
		if not hub_tx_id.is_empty() and _is_hub_ready():
			_subsystem_hub.call("abort_equipment_v2", hub_tx_id, npc_id)
		return {"ok": false, "reason": "assembler_mount_failed", "error": gd_err}

	if not hub_tx_id.is_empty() and _is_hub_ready():
		var commit_hub: Variant = _subsystem_hub.call("commit_equipment_v2", hub_tx_id, npc_id)
		if commit_hub is Dictionary and bool((commit_hub as Dictionary).get("ok", false)):
			actor["hub_loadout_revision"] = int((commit_hub as Dictionary).get("committed_revision", int(actor.get("hub_loadout_revision", 0)) + 1))

	var max_dur: int = maxi(1, int(cfg.get("max_durability", 100)))
	var mounted_rec: Dictionary = {
		"item_instance_id": inst_id,
		"garment_id": gid,
		"host_slot": host_slot,
		"mount_slots": mount_slots.duplicate(),
		"layer": layer,
		"pinned": bool(cfg.get("pinned", false)),
		"source": str(cfg.get("source", "mount")),
		"coverage_mask": (plan.get("coverage_mask", []) as Array).duplicate(),
	}
	(actor.get("mounted_items", {}) as Dictionary)[inst_id] = mounted_rec
	(actor.get("item_durability", {}) as Dictionary)[inst_id] = {
		"current": max_dur,
		"max": max_dur,
		"garment_id": gid,
		"host_slot": host_slot,
	}

	return {
		"ok": true,
		"item_instance_id": inst_id,
		"garment_id": gid,
		"replaced_item_ids": replaced_ids,
	}


func _swap_garment_atomic(actor: Dictionary, old_inst_id: String, new_cfg: Dictionary) -> Dictionary:
	var npc_id: String = str(actor.get("npc_id", ""))
	var new_inst: String = str(new_cfg.get("item_instance_id", "")).strip_edges()
	var new_gid: String = str(new_cfg.get("garment_id", "")).strip_edges()
	var host_slot: String = str(new_cfg.get("host_slot", "upper_outfit")).strip_edges()
	var mount_slots: Array = (new_cfg.get("mount_slots", ["outer_top"]) as Array).duplicate()
	var layer: int = clampi(int(new_cfg.get("layer", 2)), 1, 4)
	var dye_override: Dictionary = new_cfg.get("dye_override", {}) as Dictionary

	if old_inst_id.is_empty():
		var fallback_cfg: Dictionary = new_cfg.duplicate(true)
		fallback_cfg["allow_replace"] = true
		return _mount_garment_atomic(actor, fallback_cfg)

	var assembler: CharacterAssembler = actor.get("assembler", null) as CharacterAssembler
	if assembler == null or not is_instance_valid(assembler):
		return {"ok": false, "reason": "missing_assembler"}

	var plan: Dictionary = _build_garment_mount_plan(actor, new_inst, new_gid, host_slot, mount_slots, layer, dye_override, str(new_cfg.get("source", "")))
	if plan.has("reason"):
		return plan

	# Check whether old item occupies a different mount slot/layer (if so, unequip old cleanly before/with swap)
	var old_rec: Dictionary = (actor.get("mounted_items", {}) as Dictionary).get(old_inst_id, {}) as Dictionary
	var same_slot_swap: bool = _shares_exclusive_group(
		old_rec.get("mount_slots", []) as Array,
		mount_slots
	)

	var hub_tx_id: String = ""
	if _is_hub_ready() and bool(actor.get("hub_synced", false)):
		var actor_identity2: Dictionary = actor.get("identity", {}) as Dictionary
		var is_tapered_hub_torso2: bool = int(actor_identity2.get("height_cm", 176)) < 125 or str(actor_identity2.get("parent_race_id", "")) == "half_orc"
		var reg_g: Dictionary = _ensure_hub_garment_registered(new_gid, plan, is_tapered_hub_torso2)
		if not bool(reg_g.get("ok", false)):
			return {"ok": false, "reason": "hub_garment_register_failed", "error": str(reg_g.get("error", ""))}
		if not same_slot_swap and not old_inst_id.is_empty():
			var pre_un: Dictionary = _hub_unequip_instance(actor, old_inst_id)
			if not bool(pre_un.get("ok", false)):
				return pre_un
		var grant_res: Variant = _subsystem_hub.call("grant_inventory_item_v2", npc_id, {
			"item_instance_id": new_inst,
			"garment_id": new_gid,
			"owner_actor_id": npc_id,
			"host_slot": host_slot,
			"quantity": 1,
		})
		if grant_res is Dictionary and not bool((grant_res as Dictionary).get("ok", false)):
			return {"ok": false, "reason": "hub_inventory_grant_failed", "error": str((grant_res as Dictionary).get("error", ""))}
		_cmd_seq += 1
		var cmd_id: String = "wp_ac28_swap_%d_%s" % [_cmd_seq, _sanitize_slug(new_inst, "item").left(24)]
		var op: Dictionary = {
			"op": "swap" if same_slot_swap else "equip",
			"item_instance_id": new_inst,
			"target_host_slot": host_slot,
		}
		if str(op["op"]) == "equip":
			op["allow_replace"] = true
		var prep_hub: Variant = _subsystem_hub.call(
			"prepare_equipment_v2",
			cmd_id,
			npc_id,
			int(actor.get("hub_loadout_revision", 0)),
			op
		)
		if not (prep_hub is Dictionary) or not bool((prep_hub as Dictionary).get("ok", false)):
			return {
				"ok": false,
				"reason": "hub_swap_prepare_failed",
				"error": str((prep_hub as Dictionary).get("error", "unknown")) if prep_hub is Dictionary else "invalid_reply",
			}
		hub_tx_id = str((prep_hub as Dictionary).get("tx_id", ""))

	var gd_swap_ok: bool = false
	var gd_swap_err: String = ""
	if same_slot_swap:
		var swap_gd: Dictionary = assembler.swap_garment_plan(plan)
		gd_swap_ok = bool(swap_gd.get("ok", false))
		gd_swap_err = str(swap_gd.get("error", swap_gd.get("detail", "")))
	else:
		var prep_batch: Dictionary = assembler.prepare_batch([plan], [old_inst_id], true)
		if bool(prep_batch.get("ok", false)):
			var commit_batch: Dictionary = assembler.commit_tx(str(prep_batch.get("tx_id", "")))
			gd_swap_ok = bool(commit_batch.get("ok", false))
			gd_swap_err = str(commit_batch.get("error", commit_batch.get("detail", "")))
		else:
			gd_swap_err = str(prep_batch.get("error", prep_batch.get("detail", "")))
	if not gd_swap_ok:
		if not hub_tx_id.is_empty() and _is_hub_ready():
			_subsystem_hub.call("abort_equipment_v2", hub_tx_id, npc_id)
		return {"ok": false, "reason": "assembler_swap_failed", "error": gd_swap_err}

	if not hub_tx_id.is_empty() and _is_hub_ready():
		var commit_hub: Variant = _subsystem_hub.call("commit_equipment_v2", hub_tx_id, npc_id)
		if commit_hub is Dictionary and bool((commit_hub as Dictionary).get("ok", false)):
			actor["hub_loadout_revision"] = int((commit_hub as Dictionary).get("committed_revision", int(actor.get("hub_loadout_revision", 0)) + 1))

	var mounted_items: Dictionary = actor.get("mounted_items", {}) as Dictionary
	mounted_items.erase(old_inst_id)
	var max_dur: int = maxi(1, int(new_cfg.get("max_durability", 100)))
	mounted_items[new_inst] = {
		"item_instance_id": new_inst,
		"garment_id": new_gid,
		"host_slot": host_slot,
		"mount_slots": mount_slots.duplicate(),
		"layer": layer,
		"pinned": bool(new_cfg.get("pinned", false)),
		"source": str(new_cfg.get("source", "replace")),
		"coverage_mask": (plan.get("coverage_mask", []) as Array).duplicate(),
	}
	(actor.get("item_durability", {}) as Dictionary)[new_inst] = {
		"current": max_dur,
		"max": max_dur,
		"garment_id": new_gid,
		"host_slot": host_slot,
	}

	return {
		"ok": true,
		"old_item_instance_id": old_inst_id,
		"new_item_instance_id": new_inst,
	}


func _unmount_garment_atomic(actor: Dictionary, inst_id: String) -> Dictionary:
	var assembler: CharacterAssembler = actor.get("assembler", null) as CharacterAssembler
	if assembler == null or not is_instance_valid(assembler):
		return {"ok": false, "reason": "missing_assembler"}

	var refcounts_before: Dictionary = assembler.get_body_mask_refcounts()

	if _is_hub_ready() and bool(actor.get("hub_synced", false)):
		var hub_un: Dictionary = _hub_unequip_instance(actor, inst_id)
		if not bool(hub_un.get("ok", false)):
			return hub_un

	var gd_un: Dictionary = assembler.unequip_garment(inst_id)
	if not bool(gd_un.get("ok", false)):
		return {"ok": false, "reason": "assembler_unequip_failed", "error": str(gd_un.get("error", gd_un.get("detail", "")))}

	(actor.get("mounted_items", {}) as Dictionary).erase(inst_id)

	var refcounts_after: Dictionary = assembler.get_body_mask_refcounts()
	var restored_regions: Array[String] = []
	for reg_raw: Variant in refcounts_before.keys():
		var reg: String = str(reg_raw)
		if int(refcounts_before.get(reg, 0)) > 0 and int(refcounts_after.get(reg, 0)) == 0:
			restored_regions.append(reg)

	var avatar_rig: AvatarRig = actor.get("avatar_rig", null) as AvatarRig
	var hair_state: Dictionary = avatar_rig.get_hair_coexistence_state() if (avatar_rig != null and is_instance_valid(avatar_rig)) else {}

	return {
		"ok": true,
		"unequipped_instance_id": inst_id,
		"restored_body_regions": restored_regions,
		"hair_state": hair_state,
	}


func _hub_unequip_instance(actor: Dictionary, inst_id: String) -> Dictionary:
	var npc_id: String = str(actor.get("npc_id", ""))
	_cmd_seq += 1
	var cmd_id: String = "wp_ac28_unequip_%d_%s" % [_cmd_seq, _sanitize_slug(inst_id, "item").left(24)]
	var prep_hub: Variant = _subsystem_hub.call(
		"prepare_equipment_v2",
		cmd_id,
		npc_id,
		int(actor.get("hub_loadout_revision", 0)),
		{
			"op": "unequip_by_instance",
			"item_instance_id": inst_id,
		}
	)
	if not (prep_hub is Dictionary) or not bool((prep_hub as Dictionary).get("ok", false)):
		return {
			"ok": false,
			"reason": "hub_unequip_prepare_failed",
			"error": str((prep_hub as Dictionary).get("error", "unknown")) if prep_hub is Dictionary else "invalid_reply",
		}
	var tx_id: String = str((prep_hub as Dictionary).get("tx_id", ""))
	var commit_hub: Variant = _subsystem_hub.call("commit_equipment_v2", tx_id, npc_id)
	if not (commit_hub is Dictionary) or not bool((commit_hub as Dictionary).get("ok", false)):
		return {
			"ok": false,
			"reason": "hub_unequip_commit_failed",
			"error": str((commit_hub as Dictionary).get("error", "unknown")) if commit_hub is Dictionary else "invalid_reply",
		}
	actor["hub_loadout_revision"] = int((commit_hub as Dictionary).get("committed_revision", int(actor.get("hub_loadout_revision", 0)) + 1))
	return {"ok": true}


func _get_or_create_socket_anchor(avatar_rig: AvatarRig, socket_id: String) -> Node3D:
	if avatar_rig == null or not is_instance_valid(avatar_rig):
		return null
	var skel: Skeleton3D = avatar_rig.skeleton
	if skel == null:
		return null
	var anchor_name: String = "NpcSocketAnchor_%s" % socket_id.replace(".", "_")
	var existing: Node = skel.get_node_or_null(anchor_name)
	if existing is Node3D and is_instance_valid(existing):
		var inner: Node = existing.get_node_or_null("SocketOrigin")
		return inner as Node3D if inner is Node3D else (existing as Node3D)
	var sock_def: Dictionary = avatar_rig.get_socket_definition(socket_id)
	var bone_name: String = str(sock_def.get("bone", "head" if socket_id.begins_with("head.") else "hand.R"))
	if skel.find_bone(bone_name) < 0:
		var fb: String = str(sock_def.get("fallback_bone", "head"))
		if skel.find_bone(fb) >= 0:
			bone_name = fb
		else:
			return null
	var att: BoneAttachment3D = BoneAttachment3D.new()
	att.name = anchor_name
	att.bone_name = bone_name
	skel.add_child(att)
	var origin: Node3D = Node3D.new()
	origin.name = "SocketOrigin"
	var pos_raw: Variant = sock_def.get("pos", Vector3.ZERO)
	if pos_raw is Vector3:
		origin.position = pos_raw as Vector3
	elif pos_raw is Array and (pos_raw as Array).size() >= 3:
		var pa: Array = pos_raw as Array
		origin.position = Vector3(float(pa[0]), float(pa[1]), float(pa[2]))
	att.add_child(origin)
	return origin


func _mount_weapon_on_socket(
	actor: Dictionary,
	weapon_id: String,
	weapon_slot: String,
	socket_id: String,
	pinned: bool,
	max_durability: int
) -> Dictionary:
	var avatar_rig: AvatarRig = actor.get("avatar_rig", null) as AvatarRig
	if avatar_rig == null or not is_instance_valid(avatar_rig):
		return {"ok": false, "reason": "missing_avatar_rig"}
	var sock_node: Node3D = _get_or_create_socket_anchor(avatar_rig, socket_id)
	if sock_node == null or not is_instance_valid(sock_node):
		return {"ok": false, "reason": "missing_weapon_socket", "socket_id": socket_id}

	var mounted_weapons: Dictionary = actor.get("mounted_weapons", {}) as Dictionary
	if mounted_weapons.has(weapon_slot):
		var old_w: Dictionary = mounted_weapons[weapon_slot] as Dictionary
		var old_node: Variant = old_w.get("node", null)
		if old_node is Node and is_instance_valid(old_node):
			var on: Node = old_node as Node
			if on.get_parent() != null:
				on.get_parent().remove_child(on)
			on.free()
		mounted_weapons.erase(weapon_slot)

	var npc_id: String = str(actor.get("npc_id", ""))
	var inst_id: String = "inst_%s_wpn_%s_%d" % [
		_sanitize_slug(npc_id, "npc"),
		_sanitize_slug(weapon_id, "weapon").left(24),
		int(actor.get("event_seq", 0)),
	]
	var w_root: Node3D = Node3D.new()
	w_root.name = "Weapon_%s_%s" % [weapon_slot, _sanitize_slug(weapon_id, "wpn").left(24)]
	w_root.set_meta("item_instance_id", inst_id)
	w_root.set_meta("weapon_id", weapon_id)
	w_root.set_meta("weapon_slot", weapon_slot)

	var ident: Dictionary = actor.get("identity", {}) as Dictionary
	var prof_role: String = str(ident.get("story_role", ident.get("pool_role", "")))
	var armory_res: Dictionary = _resolve_armory_weapon_mesh(weapon_id, prof_role, weapon_slot)
	var eff_weapon_id: String = str(armory_res.get("weapon_id", weapon_id))
	w_root.set_meta("weapon_id", eff_weapon_id)
	w_root.set_meta("armory_glb_path", str(armory_res.get("glb_path", "")))
	w_root.set_meta("grip_m", armory_res.get("grip_m", Vector3.ZERO))
	w_root.set_meta("tip_m", armory_res.get("tip_m", Vector3.ZERO))
	w_root.set_meta("combat_set", str(armory_res.get("combat_set", "")))
	w_root.set_meta("weapon_source", str(armory_res.get("source", "headless_fallback")))

	if bool(armory_res.get("ok", false)) and armory_res.get("node", null) is Node3D:
		var glb_node: Node3D = armory_res["node"] as Node3D
		glb_node.name = "ArmoryWeaponMesh"
		w_root.add_child(glb_node)
	else:
		var dye_pal: Dictionary = ident.get("dye_palette", {}) as Dictionary
		var metal_col: Color = Color.html(_ensure_hex(str(dye_pal.get("metal", "#b8bfc9")), "#b8bfc9"))
		var leather_col: Color = Color.html(_ensure_hex(str(dye_pal.get("leather", "#593b25")), "#593b25"))
		var mesh_inst: MeshInstance3D = MeshInstance3D.new()
		mesh_inst.name = "WeaponMesh"
		var is_hammer: bool = eff_weapon_id.to_lower().contains("hammer") or eff_weapon_id.to_lower().contains("mace")
		mesh_inst.mesh = _build_sculpted_weapon_mesh(is_hammer)
		var mat: StandardMaterial3D = StandardMaterial3D.new()
		mat.albedo_color = metal_col if not is_hammer else metal_col.lerp(leather_col, 0.25)
		mat.metallic = 0.72
		mat.roughness = 0.34
		mesh_inst.material_override = mat
		w_root.add_child(mesh_inst)
	sock_node.add_child(w_root)

	var safe_dur: int = maxi(1, max_durability)
	mounted_weapons[weapon_slot] = {
		"item_instance_id": inst_id,
		"item_id": eff_weapon_id,
		"weapon_slot": weapon_slot,
		"socket_id": socket_id,
		"combat_set": str(armory_res.get("combat_set", "")),
		"glb_path": str(armory_res.get("glb_path", "")),
		"weapon_source": str(armory_res.get("source", "headless_fallback")),
		"pinned": pinned,
		"node": w_root,
	}
	(actor.get("item_durability", {}) as Dictionary)[inst_id] = {
		"current": safe_dur,
		"max": safe_dur,
		"garment_id": eff_weapon_id,
		"host_slot": weapon_slot,
	}

	return {
		"ok": true,
		"item_instance_id": inst_id,
		"item_id": eff_weapon_id,
		"weapon_slot": weapon_slot,
		"socket_id": socket_id,
		"combat_set": str(armory_res.get("combat_set", "")),
		"glb_path": str(armory_res.get("glb_path", "")),
		"weapon_source": str(armory_res.get("source", "headless_fallback")),
	}


func _unmount_weapon_on_socket(
	actor: Dictionary,
	weapon_slot: String,
	force_override_story_pin: bool
) -> Dictionary:
	var mounted_weapons: Dictionary = actor.get("mounted_weapons", {}) as Dictionary
	if not mounted_weapons.has(weapon_slot):
		return {"ok": false, "reason": "weapon_slot_empty", "weapon_slot": weapon_slot}
	var wrec: Dictionary = mounted_weapons[weapon_slot] as Dictionary
	if bool(wrec.get("pinned", false)) and not force_override_story_pin:
		return {
			"ok": false,
			"reason": "story_pin_protected",
			"protected_garment_id": str(wrec.get("item_id", "")),
		}
	var wnode: Variant = wrec.get("node", null)
	if wnode is Node and is_instance_valid(wnode):
		var wn: Node = wnode as Node
		if wn.get_parent() != null:
			wn.get_parent().remove_child(wn)
		wn.free()
	mounted_weapons.erase(weapon_slot)
	return {
		"ok": true,
		"unequipped_instance_id": str(wrec.get("item_instance_id", "")),
		"unequipped_garment_id": str(wrec.get("item_id", "")),
		"weapon_slot": weapon_slot,
	}


# ============================================================================
# Rust SeedSubsystemHub Synchronization Helpers
# ============================================================================

func _is_hub_ready() -> bool:
	return (
		_subsystem_hub != null
		and is_instance_valid(_subsystem_hub)
		and _subsystem_hub.has_method("register_character_v2")
		and _subsystem_hub.has_method("prepare_equipment_v2")
		and _subsystem_hub.has_method("commit_equipment_v2")
	)


func _register_actor_in_hub(actor: Dictionary) -> Dictionary:
	var identity: Dictionary = actor.get("identity", {}) as Dictionary
	var recipe: Dictionary = CharacterSaveAdapter.sanitize_recipe_for_rust_hub(identity.get("appearance_recipe", {}) as Dictionary)
	var res: Variant = _subsystem_hub.call("register_character_v2", recipe)
	if res is Dictionary:
		return res as Dictionary
	return {"ok": false, "error": "invalid_register_reply"}


func _sync_actor_to_hub(actor: Dictionary) -> Dictionary:
	if not _is_hub_ready():
		return {"ok": false, "error": "hub_not_ready"}
	var reg: Dictionary = _register_actor_in_hub(actor)
	if not bool(reg.get("ok", false)):
		return reg
	actor["hub_synced"] = true
	actor["hub_loadout_revision"] = int(reg.get("loadout_revision", 0))
	var npc_id: String = str(actor.get("npc_id", ""))
	var mounted_items: Dictionary = actor.get("mounted_items", {}) as Dictionary
	for inst_id_raw: Variant in mounted_items.keys():
		var inst_id: String = str(inst_id_raw)
		var rec: Dictionary = mounted_items[inst_id] as Dictionary
		var gid: String = str(rec.get("garment_id", ""))
		var host_slot: String = str(rec.get("host_slot", "upper_outfit"))
		var mount_slots: Array = rec.get("mount_slots", ["outer_top"]) as Array
		var layer: int = int(rec.get("layer", 2))
		var plan: Dictionary = _build_garment_mount_plan(actor, inst_id, gid, host_slot, mount_slots, layer, {}, str(rec.get("source", "")))
		if plan.has("reason"):
			return plan
		var sync_id: Dictionary = actor.get("identity", {}) as Dictionary
		var sync_pr: String = str(sync_id.get("parent_race_id", ""))
		var g_reg: Dictionary = _ensure_hub_garment_registered(gid, plan, int(sync_id.get("height_cm", 176)) < 125 or sync_pr == "half_orc" or sync_pr == "dwarf")
		if not bool(g_reg.get("ok", false)):
			return g_reg
		_subsystem_hub.call("grant_inventory_item_v2", npc_id, {
			"item_instance_id": inst_id,
			"garment_id": gid,
			"owner_actor_id": npc_id,
			"host_slot": host_slot,
			"quantity": 1,
		})
		_cmd_seq += 1
		var cmd_id: String = "wp_ac28_sync_%d_%s" % [_cmd_seq, _sanitize_slug(inst_id, "item").left(24)]
		var prep: Variant = _subsystem_hub.call(
			"prepare_equipment_v2",
			cmd_id,
			npc_id,
			int(actor.get("hub_loadout_revision", 0)),
			{
				"op": "equip",
				"item_instance_id": inst_id,
				"target_host_slot": host_slot,
				"allow_replace": true,
			}
		)
		if prep is Dictionary and bool((prep as Dictionary).get("ok", false)):
			var commit: Variant = _subsystem_hub.call("commit_equipment_v2", str((prep as Dictionary).get("tx_id", "")), npc_id)
			if commit is Dictionary and bool((commit as Dictionary).get("ok", false)):
				actor["hub_loadout_revision"] = int((commit as Dictionary).get("committed_revision", int(actor.get("hub_loadout_revision", 0)) + 1))
	return {"ok": true, "npc_id": npc_id, "loadout_revision": int(actor.get("hub_loadout_revision", 0))}


func _ensure_hub_garment_registered(
	garment_id: String,
	plan: Dictionary,
	is_small_stature: bool = false
) -> Dictionary:
	if not _is_hub_ready():
		return {"ok": false, "error": "hub_not_ready"}
	var host_slot: String = str(plan.get("host_slot", "upper_outfit"))
	var mount_slots: Array = (plan.get("mount_slots", ["outer_top"]) as Array).duplicate()
	var layer: int = clampi(int(plan.get("layer", 2)), 1, 4)
	var reg_mode: String = "%s_L%d" % ["small" if is_small_stature else "standard", layer]
	if str(_registered_hub_garments.get(garment_id, "")) == reg_mode:
		return {"ok": true, "cached": true}

	var bounds: Array = LAYER_CLEARANCE_BOUNDS_M.get(layer, [0.018, 0.030]) as Array
	var r6_meta: Dictionary = plan.get("r6_wardrobe", {}) as Dictionary if (plan.get("r6_wardrobe", null) is Dictionary) else {}
	var base_offset_m: float = float(plan.get("shell_offset_m", r6_meta.get("layer_clearance_m", LAYER_DEFAULT_CLEARANCE_M.get(layer, 0.023))))
	var offset_m: float = clampf(
		base_offset_m,
		float(bounds[0]),
		float(bounds[1])
	)
	var req_bones: Array = []
	for b_raw: Variant in (plan.get("required_bones", ["chest"]) as Array):
		var bs: String = str(b_raw)
		if bs == "skirt_F" or bs == "skirt_B":
			continue
		if not req_bones.has(bs):
			req_bones.append(bs)
	if req_bones.is_empty():
		req_bones.append("chest")
	var req_sockets: Array = (plan.get("required_sockets", []) as Array).duplicate()
	var cov_mask: Array = []
	var clearance_map: Dictionary = {}
	var raw_mask_v: Variant = plan.get("coverage_mask", plan.get("body_mask", []))
	for r_raw: Variant in (raw_mask_v as Array if raw_mask_v is Array else []):
		var rs: String = str(r_raw)
		if PROTECTED_BODY_MASK_REGIONS.has(rs):
			continue
		# Small-stature & stout-leg races (gnome/halfling/dwarf/half_orc) avoid synthetic-cage
		# collar/shin inversions on the Hub while Godot CharacterAssembler retains full authored occlusion.
		if is_small_stature and host_slot == "upper_outfit" and (rs == "CHEST" or rs == "BACK"):
			continue
		if is_small_stature and host_slot == "lower_outfit" and (rs == "SHIN_L" or rs == "SHIN_R"):
			continue
		if host_slot == "upper_outfit" and layer == 1 and rs == "CHEST":
			continue
		if not cov_mask.has(rs):
			cov_mask.append(rs)
			clearance_map[rs] = offset_m
	if host_slot == "upper_outfit" and cov_mask.is_empty():
		cov_mask.append("ABDOMEN")
		clearance_map["ABDOMEN"] = offset_m

	var desc: Dictionary = {
		"schemaVersion": 2,
		"id": garment_id,
		"entryId": garment_id,
		"hostSlot": host_slot,
		"mountSlots": mount_slots,
		"layer": layer,
		"optTier": "G-OPT1",
		"voxelSizeMeters": 0.010,
		"requiredBones": req_bones,
		"requiredSockets": req_sockets,
		"coverageMask": cov_mask,
		"preserveMask": PROTECTED_BODY_MASK_REGIONS.duplicate(),
		"clearanceByRegionM": clearance_map,
		"shellOffsetMeters": offset_m,
		"compatibleRigProfiles": ["all_humanoids", "steppe_standard", "human_morningstar"],
		"excludedTraits": [],
		"accommodationIds": ["small_hem_taper", "ear_slit_hood_or_helm", "beard_collar_clearance"],
		"garmentParts": [
			{
				"partId": _sanitize_slug("part_%s" % garment_id, "part_garment").left(64),
				"bone": str(req_bones[0]),
				"rigidity": "rigid" if (host_slot == "headwear_hat" or host_slot == "face_accessory") else "semi_rigid",
				"layer": layer,
				"clearanceM": offset_m,
				"voxelSizeMeters": 0.010,
				"materialId": str(plan.get("material_id", "fabric")),
				"cuffThicknessM": 0.008,
				"requiresClosedCrown": host_slot == "headwear_hat",
				"declaredOpenings": [],
				"firstPersonVisible": host_slot != "headwear_hat" and host_slot != "face_accessory",
			},
		],
		"clothParts": [],
		"paletteSlots": ["fabric_primary", "fabric_trim"],
		"hasSplitSkirt": false,
		"hasDynamicCloth": false,
	}

	var hair_spec_raw: Variant = plan.get("hair_interaction", {})
	if hair_spec_raw is Dictionary and not (hair_spec_raw as Dictionary).is_empty():
		var hs: Dictionary = hair_spec_raw as Dictionary
		var mode_str: String = str(hs.get("render_variant", "hair.under_hat"))
		if mode_str in ["hair.default", "hair.under_hat", "hair.under_helmet", "hair.hidden_regions"]:
			desc["hairInteraction"] = {
				"mode": mode_str,
				"hiddenRegions": (hs.get("hidden_regions", ["scalp_crown"]) as Array).duplicate(),
			}

	var res: Variant = _subsystem_hub.call("register_garment_v2", desc)
	if res is Dictionary and bool((res as Dictionary).get("ok", false)):
		_registered_hub_garments[garment_id] = reg_mode
		return {"ok": true}
	return {
		"ok": false,
		"error": str((res as Dictionary).get("error", "register_failed")) if res is Dictionary else "invalid_reply",
	}


# ============================================================================
# Modular Sculpted 3D Geometry Builders (ZERO BoxMesh Primitives!)
# ============================================================================

func _build_garment_mount_plan(
	actor: Dictionary,
	item_instance_id: String,
	garment_id: String,
	host_slot: String,
	mount_slots: Array,
	layer: int,
	dye_override: Dictionary,
	source: String = ""
) -> Dictionary:
	var identity: Dictionary = actor.get("identity", {}) as Dictionary
	var dye_pal: Dictionary = (identity.get("dye_palette", {}) as Dictionary).duplicate(true)
	if not dye_override.is_empty():
		for dk: Variant in dye_override.keys():
			dye_pal[str(dk)] = str(dye_override[dk])

	var legacy_base := source in ["cultural_outfit", "cultural_headwear", "cultural_face_accessory", "story_pin"]
	if source == Outfit.SOURCE or (not legacy_base and Wardrobe.has_item(garment_id)):
		# The shared shell transform scales both body and authored mesh together.
		# No resampling or unverified body-profile deformation is performed here.
		var dyes := {"primary_dye": dye_pal.get("fabricPrimary", ""), "secondary_dye": dye_pal.get("fabricTrim", "")}
		var result := Wardrobe.make_mount_plan(identity.race_id, garment_id, item_instance_id, host_slot, dyes)
		if not result.get("ok", false):
			return {"ok": false, "reason": result.get("reason", "wardrobe_fit_rejected")}
		var plan: Dictionary = result.plan
		if plan.host_slot != host_slot or plan.mount_slots != mount_slots or int(plan.layer) != layer:
			return {"ok": false, "reason": "wardrobe_assignment_mismatch"}
		if not _prepare_fitted_body(actor):
			return {"ok": false, "reason": "missing_fitted_body"}
		return plan

	var primary_col: Color = Color.html(_ensure_hex(str(dye_pal.get("fabricPrimary", "#284c7a")), "#284c7a"))
	var trim_col: Color = Color.html(_ensure_hex(str(dye_pal.get("fabricTrim", "#d9a441")), "#d9a441"))
	var leather_col: Color = Color.html(_ensure_hex(str(dye_pal.get("leather", "#593b25")), "#593b25"))
	var metal_col: Color = Color.html(_ensure_hex(str(dye_pal.get("metal", "#b8bfc9")), "#b8bfc9"))

	var offset_m: float = float(LAYER_DEFAULT_CLEARANCE_M.get(layer, 0.023))
	var primary_mount: String = str(mount_slots[0]) if not mount_slots.is_empty() else "outer_top"
	var gid_low: String = garment_id.to_lower()
	var steppe_meta: Dictionary = _steppe_wearables.get(garment_id, {}) as Dictionary

	var required_bones: Array = []
	var required_sockets: Array = []
	var coverage_mask: Array = []
	var bone_parts: Array = []
	var rigid_sockets: Array = []
	var split_skirt_panels: Array = []
	var cloth_parts: Array = []
	var hair_interaction: Dictionary = {}
	var material_id: String = "fabric"

	var shell_col: Color = primary_col
	if host_slot == "footwear_shoes" or host_slot == "waist_ornament" or gid_low.contains("leather") or gid_low.contains("apron") or gid_low.contains("boot"):
		shell_col = leather_col
		material_id = "leather"
	elif gid_low.contains("iron") or gid_low.contains("steel") or gid_low.contains("brass") or gid_low.contains("pauldron") or gid_low.contains("helm") or gid_low.contains("brigandine"):
		shell_col = metal_col.lerp(primary_col, 0.35)
		material_id = "forged_metal"
	elif host_slot == "cloak_backpiece":
		shell_col = primary_col.lerp(trim_col, 0.18)
		material_id = "fabric"

	match host_slot:
		"upper_outfit":
			if primary_mount == "under_top":
				required_bones = ["spine", "chest"]
				coverage_mask = ["CHEST", "ABDOMEN"]
				bone_parts.append(_make_bone_part("chest", _build_sculpted_shell_mesh(0.21 + offset_m, 0.36, 0.14 + offset_m, 12), Vector3(0.0, 0.02, 0.0), shell_col.lightened(0.14)))
			elif primary_mount == "armor_chest":
				required_bones = ["spine", "chest", "shoulder.L", "shoulder.R"]
				coverage_mask = ["CHEST", "BACK"]
				material_id = "leather" if gid_low.contains("falconer") or gid_low.contains("zodog") else "forged_metal"
				bone_parts.append(_make_bone_part("chest", _build_sculpted_shell_mesh(0.225 + offset_m, 0.34, 0.15 + offset_m, 12), Vector3(0.0, 0.03, 0.0), shell_col))
				bone_parts.append(_make_bone_part("shoulder.L", _build_sculpted_shell_mesh(0.085, 0.11, 0.085, 10), Vector3(-0.02, 0.01, 0.0), trim_col))
				bone_parts.append(_make_bone_part("shoulder.R", _build_sculpted_shell_mesh(0.085, 0.11, 0.085, 10), Vector3(0.02, 0.01, 0.0), trim_col))
			else:
				var is_deel_split: bool = gid_low.contains("steppe_deel_outer") or gid_low.contains("steppe_deel_coat_a") or bool(steppe_meta.get("hasSplitSkirt", false))
				required_bones = ["chest", "spine", "pelvis", "upperArm.L", "upperArm.R"]
				coverage_mask = ["CHEST", "BACK", "ABDOMEN"]
				bone_parts.append(_make_bone_part("chest", _build_sculpted_shell_mesh(0.22 + offset_m, 0.40, 0.15 + offset_m, 14), Vector3(0.0, 0.02, 0.0), shell_col))
				bone_parts.append(_make_bone_part("upperArm.L", _build_sculpted_shell_mesh(0.068 + offset_m * 0.5, 0.24, 0.068 + offset_m * 0.5, 10), Vector3(0.0, -0.11, 0.0), shell_col.darkened(0.08)))
				bone_parts.append(_make_bone_part("upperArm.R", _build_sculpted_shell_mesh(0.068 + offset_m * 0.5, 0.24, 0.068 + offset_m * 0.5, 10), Vector3(0.0, -0.11, 0.0), shell_col.darkened(0.08)))
				if is_deel_split:
					required_bones.append("skirt_F")
					required_bones.append("skirt_B")
					split_skirt_panels.append({
						"part_id": "%s_skirt_front" % garment_id,
						"side": "front",
						"bone": "skirt_F",
						"mesh": _build_sculpted_panel_mesh(0.26, 0.34, 0.018),
						"local_offset": Vector3(0.0, -0.16, 0.03),
						"palette_channel": "cloth_primary",
					})
					split_skirt_panels.append({
						"part_id": "%s_skirt_back" % garment_id,
						"side": "back",
						"bone": "skirt_B",
						"mesh": _build_sculpted_panel_mesh(0.26, 0.34, 0.018),
						"local_offset": Vector3(0.0, -0.16, -0.03),
						"palette_channel": "cloth_primary",
					})
		"lower_outfit":
			required_bones = ["pelvis", "thigh.L", "thigh.R"]
			if primary_mount == "greaves":
				required_bones = ["shin.L", "shin.R"]
				coverage_mask = ["SHIN_L", "SHIN_R"]
				bone_parts.append(_make_bone_part("shin.L", _build_sculpted_shell_mesh(0.068 + offset_m * 0.5, 0.30, 0.072 + offset_m * 0.5, 10), Vector3(0.0, -0.16, 0.0), metal_col, "cloth_accent"))
				bone_parts.append(_make_bone_part("shin.R", _build_sculpted_shell_mesh(0.068 + offset_m * 0.5, 0.30, 0.072 + offset_m * 0.5, 10), Vector3(0.0, -0.16, 0.0), metal_col, "cloth_accent"))
			else:
				coverage_mask = ["PELVIS", "THIGH_L", "THIGH_R"]
				var pants_col: Color = shell_col.darkened(0.18)
				bone_parts.append(_make_bone_part("pelvis", _build_sculpted_shell_mesh(0.185 + offset_m, 0.16, 0.135 + offset_m, 12), Vector3(0.0, -0.02, 0.0), pants_col, "cloth_secondary"))
				bone_parts.append(_make_bone_part("thigh.L", _build_sculpted_shell_mesh(0.082 + offset_m * 0.5, 0.32, 0.082 + offset_m * 0.5, 10), Vector3(0.0, -0.16, 0.0), pants_col, "cloth_secondary"))
				bone_parts.append(_make_bone_part("thigh.R", _build_sculpted_shell_mesh(0.082 + offset_m * 0.5, 0.32, 0.082 + offset_m * 0.5, 10), Vector3(0.0, -0.16, 0.0), pants_col, "cloth_secondary"))
		"waist_ornament":
			required_bones = ["pelvis"]
			required_sockets = ["pelvis"]
			coverage_mask = []
			if primary_mount == "belt.L" or primary_mount == "belt.R":
				required_sockets = [primary_mount]
				rigid_sockets.append({
					"part_id": "%s_pouch" % garment_id,
					"socket_id": primary_mount,
					"mesh": _build_sculpted_shell_mesh(0.055, 0.11, 0.045, 10),
					"offset": Vector3(0.0, -0.03, 0.0),
					"palette_channel": "cloth_accent",
				})
			else:
				bone_parts.append(_make_bone_part("pelvis", _build_sculpted_shell_mesh(0.195 + offset_m, 0.085, 0.145 + offset_m, 14), Vector3(0.0, 0.05, 0.0), trim_col.lerp(leather_col, 0.5), "cloth_secondary"))
		"footwear_shoes":
			offset_m = 0.008 if layer == 1 else (0.018 if layer == 2 else offset_m)
			required_bones = ["shin.L", "shin.R", "foot.L", "foot.R"]
			# Low/mid footwear only covers feet; never hide full shins (prevents ankle-boot air gaps).
			coverage_mask = ["FOOT_L", "FOOT_R"]
			bone_parts.append(_make_bone_part("foot.L", _build_sculpted_shell_mesh(0.062 + offset_m * 0.4, 0.13, 0.115 + offset_m * 0.4, 10), Vector3(0.0, 0.04, 0.02), leather_col, "cloth_secondary"))
			bone_parts.append(_make_bone_part("foot.R", _build_sculpted_shell_mesh(0.062 + offset_m * 0.4, 0.13, 0.115 + offset_m * 0.4, 10), Vector3(0.0, 0.04, 0.02), leather_col, "cloth_secondary"))
		"gloves":
			required_bones = ["hand.L", "hand.R"]
			coverage_mask = []
			var gl_prim_hex: String = "#" + leather_col.to_html(false)
			var gl_sec_hex: String = "#" + trim_col.to_html(false)
			var gl_id: String = garment_id if Wardrobe.is_v7_cgrip_glove(garment_id) else "glove_fingerless_travel_leather"
			bone_parts.append(_make_bone_part("hand.L", Wardrobe.build_v7_cgrip_glove_mesh("L", gl_id, gl_prim_hex, gl_sec_hex), Vector3.ZERO, leather_col, "cloth_primary"))
			bone_parts.append(_make_bone_part("hand.R", Wardrobe.build_v7_cgrip_glove_mesh("R", gl_id, gl_prim_hex, gl_sec_hex), Vector3.ZERO, leather_col, "cloth_primary"))
		"cloak_backpiece":
			required_bones = ["chest", "shoulder.L", "shoulder.R"]
			coverage_mask = []
			if primary_mount == "back_accessory":
				required_sockets = ["back.high"]
				rigid_sockets.append({
					"part_id": "%s_back" % garment_id,
					"socket_id": "back.high",
					"mesh": _build_sculpted_shell_mesh(0.08, 0.34, 0.065, 10),
					"offset": Vector3(0.0, -0.06, -0.04),
					"palette_channel": "cloth_accent",
				})
			else:
				required_sockets = ["cape.root"]
				cloth_parts.append({
					"panel_id": "%s_cape" % garment_id,
					"socket_id": "cape.root",
					"anchor_bones": ["chest", "shoulder.L", "shoulder.R"],
					"anchor_offset": Vector3(0.0, 0.02, -0.04),
					"width_m": 0.44,
					"height_m": 0.72,
					"pinned_edge": "top",
					"grid_size": [5, 7],
					"thickness_m": 0.016,
					"min_clearance_m": 0.032,
					"max_backward_penetration_m": 0.0,
					"material_id": "fabric",
					"primary_hex": _ensure_hex(str(dye_pal.get("fabricPrimary", "#284c7a")), "#284c7a"),
					"trim_hex": _ensure_hex(str(dye_pal.get("fabricTrim", "#d9a441")), "#d9a441"),
				})
		"headwear_hat":
			required_bones = ["head"]
			required_sockets = ["head.crown"]
			coverage_mask = [] # Protected HEAD/NECK are strictly forbidden from coverage_mask
			var tier_v7: String = FitterV7.classify_v7_hair_coexistence_tier(garment_id, {"mount_slots": mount_slots, "host_slot": host_slot})
			var is_helmet: bool = tier_v7 == "FULL_HELM" or primary_mount == "helmet"
			var is_crown: bool = tier_v7 == "OPEN_CROWN" or primary_mount == "crown"
			if is_helmet:
				tier_v7 = "FULL_HELM"
			var v7_var: String = str(FitterV7.V7_HAIR_VARIANT_BY_TIER.get(tier_v7, "hair.default"))
			if tier_v7 == "FULL_HELM" or tier_v7 == "HOOD_COWL":
				hair_interaction = {
					"tier": tier_v7,
					"render_variant": v7_var,
					"hidden_regions": ["scalp_crown", "scalp_sides"],
				}
			elif tier_v7 == "BRIMMED_HAT":
				hair_interaction = {
					"tier": tier_v7,
					"render_variant": v7_var,
					"hidden_regions": ["scalp_crown"],
				}
			var hat_mesh: ArrayMesh = _build_sculpted_hat_mesh(is_helmet, is_crown)
			rigid_sockets.append({
				"part_id": "%s_hat" % garment_id,
				"socket_id": "head.crown",
				"mesh": hat_mesh,
				"offset": Vector3(0.0, 0.015, 0.0),
				"palette_channel": "cloth_accent" if (is_helmet or is_crown) else "cloth_primary",
			})
		"face_accessory":
			required_bones = ["head"]
			var acc_socket: String = "head.face"
			if primary_mount == "ear.L":
				acc_socket = "head.ear.L"
			elif primary_mount == "ear.R":
				acc_socket = "head.ear.R"
			required_sockets = [acc_socket]
			coverage_mask = []
			rigid_sockets.append({
				"part_id": "%s_face_acc" % garment_id,
				"socket_id": acc_socket,
				"mesh": _build_sculpted_shell_mesh(0.045, 0.026, 0.024, 10),
				"offset": Vector3(0.0, 0.0, 0.012),
				"palette_channel": "cloth_accent",
			})
		_:
			required_bones = ["chest"]
			coverage_mask = ["CHEST"]
			bone_parts.append(_make_bone_part("chest", _build_sculpted_shell_mesh(0.22, 0.34, 0.15, 12), Vector3(0.0, 0.02, 0.0), shell_col))

	return {
		"legacy_cultural_base": legacy_base,
		"item_instance_id": item_instance_id,
		"item_id": garment_id,
		"garment_id": garment_id,
		"host_slot": host_slot,
		"mount_slots": mount_slots.duplicate(),
		"layer": layer,
		"shell_offset_m": offset_m,
		"material_id": material_id,
		"required_bones": required_bones,
		"required_sockets": required_sockets,
		"body_mask": coverage_mask,
		"coverage_mask": coverage_mask,
		"preserve_mask": PROTECTED_BODY_MASK_REGIONS.duplicate(),
		"bone_parts": bone_parts,
		"rigid_sockets": rigid_sockets,
		"split_skirt_panels": split_skirt_panels,
		"cloth_parts": cloth_parts,
		"hair_coexistence": hair_interaction,
		"hair_interaction": hair_interaction,
		"palette_overrides": {
			"cloth_primary": primary_col,
			"cloth_secondary": trim_col,
			"cloth_accent": metal_col,
		},
	}


func _make_bone_part(
	bone_name: String,
	mesh: ArrayMesh,
	offset: Vector3,
	_col: Color,
	palette_channel: String = "cloth_primary"
) -> Dictionary:
	return {
		"part_id": "bone_%s" % bone_name.replace(".", "_"),
		"bone": bone_name,
		"mesh": mesh,
		"local_offset": offset,
		"palette_channel": palette_channel,
	}


## Legacy ovoid body-region probes, ovoid eyes, ovoid beards, and ovoid hair
## builders have been permanently retired in favor of the single canonical V7
## Option-3 1.25 cm voxel head (`mount_v7_option3_head_on_rig`) + fitted V7 body.


## Builds a non-BoxMesh sculpted closed ovoid/ellipsoid ArrayMesh shell.
func _build_sculpted_shell_mesh(rx: float, height_y: float, rz: float, segs: int = 10) -> ArrayMesh:
	var st: SurfaceTool = SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var rings: int = 6
	var half_h: float = height_y * 0.5
	var grid: Array = []
	for r: int in range(rings + 1):
		var v: float = float(r) / float(rings)
		var phi: float = v * PI
		var sin_p: float = sin(phi)
		var cos_p: float = cos(phi)
		var row: Array[Vector3] = []
		for s: int in range(segs + 1):
			var u: float = float(s) / float(segs)
			var theta: float = u * TAU
			var p: Vector3 = Vector3(
				rx * sin_p * cos(theta),
				half_h * cos_p,
				rz * sin_p * sin(theta)
			)
			row.append(p)
		grid.append(row)

	for r: int in range(rings):
		var row0: Array = grid[r] as Array
		var row1: Array = grid[r + 1] as Array
		for s: int in range(segs):
			var p00: Vector3 = row0[s] as Vector3
			var p01: Vector3 = row0[s + 1] as Vector3
			var p10: Vector3 = row1[s] as Vector3
			var p11: Vector3 = row1[s + 1] as Vector3
			st.add_vertex(p00)
			st.add_vertex(p10)
			st.add_vertex(p01)
			st.add_vertex(p01)
			st.add_vertex(p10)
			st.add_vertex(p11)
	st.generate_normals()
	return st.commit()


## Builds a sculpted conical/domed headwear ArrayMesh (zero BoxMesh).
func _build_sculpted_hat_mesh(is_helmet: bool, is_crown: bool) -> ArrayMesh:
	var st: SurfaceTool = SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var segs: int = 12
	var profile: Array = []
	if is_crown:
		profile = [
			[0.118, 0.00],
			[0.122, 0.024],
			[0.112, 0.045],
			[0.095, 0.045],
		]
	elif is_helmet:
		profile = [
			[0.132, -0.055],
			[0.136, 0.01],
			[0.125, 0.068],
			[0.072, 0.108],
			[0.004, 0.124],
		]
	else:
		# Conical / brimmed steppe felt cap or tricorn silhouette
		profile = [
			[0.168, -0.01],
			[0.142, 0.015],
			[0.122, 0.048],
			[0.078, 0.102],
			[0.004, 0.145],
		]
	var rings: Array = []
	for pt_raw: Variant in profile:
		var pt: Array = pt_raw as Array
		var rad: float = float(pt[0])
		var py: float = float(pt[1])
		var ring: Array[Vector3] = []
		for s: int in range(segs + 1):
			var theta: float = (float(s) / float(segs)) * TAU
			ring.append(Vector3(rad * cos(theta), py, rad * sin(theta)))
		rings.append(ring)

	for r: int in range(rings.size() - 1):
		var r0: Array = rings[r] as Array
		var r1: Array = rings[r + 1] as Array
		for s: int in range(segs):
			var p00: Vector3 = r0[s] as Vector3
			var p01: Vector3 = r0[s + 1] as Vector3
			var p10: Vector3 = r1[s] as Vector3
			var p11: Vector3 = r1[s + 1] as Vector3
			st.add_vertex(p00)
			st.add_vertex(p01)
			st.add_vertex(p10)
			st.add_vertex(p01)
			st.add_vertex(p11)
			st.add_vertex(p10)
	st.generate_normals()
	return st.commit()


## Builds a sculpted double-sided split-skirt coat panel ArrayMesh (zero BoxMesh).
func _build_sculpted_panel_mesh(width_x: float, height_y: float, depth_z: float) -> ArrayMesh:
	var st: SurfaceTool = SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var cols: int = 4
	var rows: int = 4
	var grid_f: Array = []
	var grid_b: Array = []
	for r: int in range(rows + 1):
		var v: float = float(r) / float(rows)
		var y: float = (0.5 - v) * height_y
		var flare: float = 1.0 + v * 0.22
		var rf: Array[Vector3] = []
		var rb: Array[Vector3] = []
		for c: int in range(cols + 1):
			var u: float = (float(c) / float(cols)) - 0.5
			var x: float = u * width_x * flare
			var curve_z: float = -absf(u) * 0.03
			rf.append(Vector3(x, y, curve_z + depth_z * 0.5))
			rb.append(Vector3(x, y, curve_z - depth_z * 0.5))
		grid_f.append(rf)
		grid_b.append(rb)
	for r: int in range(rows):
		var f0: Array = grid_f[r] as Array
		var f1: Array = grid_f[r + 1] as Array
		var b0: Array = grid_b[r] as Array
		var b1: Array = grid_b[r + 1] as Array
		for c: int in range(cols):
			st.add_vertex(f0[c] as Vector3)
			st.add_vertex(f1[c] as Vector3)
			st.add_vertex(f0[c + 1] as Vector3)
			st.add_vertex(f0[c + 1] as Vector3)
			st.add_vertex(f1[c] as Vector3)
			st.add_vertex(f1[c + 1] as Vector3)
			st.add_vertex(b0[c] as Vector3)
			st.add_vertex(b0[c + 1] as Vector3)
			st.add_vertex(b1[c] as Vector3)
			st.add_vertex(b0[c + 1] as Vector3)
			st.add_vertex(b1[c + 1] as Vector3)
			st.add_vertex(b1[c] as Vector3)
	st.generate_normals()
	return st.commit()


static func resolve_cultural_bard_instrument(culture_or_region: String) -> String:
	var key: String = culture_or_region.strip_edges().to_lower()
	if CULTURAL_BARD_INSTRUMENTS.has(key):
		return str(CULTURAL_BARD_INSTRUMENTS[key])
	if key.contains("desert") or key.contains("oasis"):
		return str(CULTURAL_BARD_INSTRUMENTS["desert_oasis"])
	if key.contains("frostgate") or key.contains("alpine"):
		return str(CULTURAL_BARD_INSTRUMENTS["alpine_frostgate"])
	if key.contains("copperanvil") or key.contains("dwarf") or key.contains("dwf"):
		return str(CULTURAL_BARD_INSTRUMENTS["dwarven_copperanvil"])
	if key.contains("steppe") or key.contains("nomad"):
		return str(CULTURAL_BARD_INSTRUMENTS["steppe_nomad"])
	if key.contains("underdark") or key.contains("myconid"):
		return str(CULTURAL_BARD_INSTRUMENTS["underdark_myconid"])
	return str(CULTURAL_BARD_INSTRUMENTS["elven_silverwoods"])


static func resolve_artisan_guild_tool(profession: String) -> String:
	var key: String = profession.strip_edges().to_lower()
	if ARTISAN_GUILD_TOOLS.has(key):
		return str(ARTISAN_GUILD_TOOLS[key])
	match key:
		"smith", "forge", "armorer", "weaponsmith":
			return str(ARTISAN_GUILD_TOOLS["blacksmith"])
		"herbalist", "apothecary":
			return str(ARTISAN_GUILD_TOOLS["alchemist"])
		"lumberjack", "forester", "logger":
			return str(ARTISAN_GUILD_TOOLS["woodcutter"])
		"prospector", "quarryman":
			return str(ARTISAN_GUILD_TOOLS["miner"])
		"scribe", "archivist", "cartographer":
			return str(ARTISAN_GUILD_TOOLS["scholar"])
		"chef", "baker", "innkeeper", "tavern_cook":
			return str(ARTISAN_GUILD_TOOLS["cook"])
		_:
			return ""


static func resolve_regional_offhand_shield(culture_or_polity: String) -> String:
	var key: String = culture_or_polity.strip_edges().to_lower()
	if REGIONAL_OFFHAND_SHIELDS.has(key):
		return str(REGIONAL_OFFHAND_SHIELDS[key])
	if key.contains("copperanvil") or key.contains("dwarf") or key.contains("dwf"):
		return str(REGIONAL_OFFHAND_SHIELDS["copperanvil"])
	if key.contains("silverwoods") or key.contains("emerald_bough") or key.contains("elf"):
		return str(REGIONAL_OFFHAND_SHIELDS["silverwoods"])
	if key.contains("blacksail") or key.contains("black_sail") or key.contains("greyharbor") or key.contains("pirate") or key.contains("corsair"):
		return str(REGIONAL_OFFHAND_SHIELDS["blacksail"])
	if key.contains("drow") or key.contains("underdark"):
		return str(REGIONAL_OFFHAND_SHIELDS["drow"])
	if key.contains("silver_spire") or key.contains("scholar") or key.contains("astral") or key.contains("academy") or key.contains("mage"):
		return str(REGIONAL_OFFHAND_SHIELDS["silver_spire"])
	return str(REGIONAL_OFFHAND_SHIELDS["morningstar"])


static func resolve_regional_ranged_weapon(culture_or_polity: String) -> String:
	var key: String = culture_or_polity.strip_edges().to_lower()
	if REGIONAL_RANGED_ARMS.has(key):
		return str(REGIONAL_RANGED_ARMS[key])
	if key.contains("copperanvil") or key.contains("dwarf") or key.contains("arbalest"):
		return str(REGIONAL_RANGED_ARMS["copperanvil"])
	if key.contains("steppe") or key.contains("nomad") or key.contains("khan"):
		return str(REGIONAL_RANGED_ARMS["steppe"])
	if key.contains("blacksail") or key.contains("black_sail") or key.contains("greyharbor") or key.contains("pirate") or key.contains("corsair"):
		return str(REGIONAL_RANGED_ARMS["blacksail"])
	if key.contains("drow") or key.contains("underdark"):
		return str(REGIONAL_RANGED_ARMS["drow"])
	if key.contains("ironthorn") or key.contains("alpine") or key.contains("frost") or key.contains("javelin"):
		return str(REGIONAL_RANGED_ARMS["ironthorn"])
	return str(REGIONAL_RANGED_ARMS["silverwoods"])


static func resolve_regional_polearm(culture_or_polity: String) -> String:
	var key: String = culture_or_polity.strip_edges().to_lower()
	if REGIONAL_POLEARM_WEAPONS.has(key):
		return str(REGIONAL_POLEARM_WEAPONS[key])
	if key.contains("copperanvil") or key.contains("dwarf") or key.contains("bardiche"):
		return str(REGIONAL_POLEARM_WEAPONS["copperanvil"])
	if key.contains("silverwoods") or key.contains("emerald_bough") or key.contains("elf") or key.contains("glaive"):
		return str(REGIONAL_POLEARM_WEAPONS["silverwoods"])
	if key.contains("blacksail") or key.contains("black_sail") or key.contains("greyharbor") or key.contains("pirate") or key.contains("harpoon"):
		return str(REGIONAL_POLEARM_WEAPONS["blacksail"])
	if key.contains("ironthorn") or key.contains("alpine") or key.contains("frost") or key.contains("partisan"):
		return str(REGIONAL_POLEARM_WEAPONS["ironthorn"])
	if key.contains("drow") or key.contains("underdark") or key.contains("trident"):
		return str(REGIONAL_POLEARM_WEAPONS["drow"])
	return str(REGIONAL_POLEARM_WEAPONS["morningstar"])


static func resolve_regional_agile_blade(culture_or_polity: String) -> String:
	var key: String = culture_or_polity.strip_edges().to_lower()
	if REGIONAL_AGILE_BLADES.has(key):
		return str(REGIONAL_AGILE_BLADES[key])
	if key.contains("steppe") or key.contains("desert") or key.contains("nomad") or key.contains("khan") or key.contains("scimitar"):
		return str(REGIONAL_AGILE_BLADES["steppe"])
	if key.contains("silverwoods") or key.contains("emerald_bough") or key.contains("elf") or key.contains("leafblade"):
		return str(REGIONAL_AGILE_BLADES["silverwoods"])
	if key.contains("blacksail") or key.contains("black_sail") or key.contains("greyharbor") or key.contains("pirate") or key.contains("cutlass"):
		return str(REGIONAL_AGILE_BLADES["blacksail"])
	if key.contains("drow") or key.contains("underdark") or key.contains("kris"):
		return str(REGIONAL_AGILE_BLADES["drow"])
	if key.contains("copperanvil") or key.contains("dwarf") or key.contains("dirk"):
		return str(REGIONAL_AGILE_BLADES["copperanvil"])
	return str(REGIONAL_AGILE_BLADES["morningstar"])


static func resolve_regional_heavy_greatweapon(culture_or_polity: String) -> String:
	var key: String = culture_or_polity.strip_edges().to_lower()
	if REGIONAL_HEAVY_GREATWEAPONS.has(key):
		return str(REGIONAL_HEAVY_GREATWEAPONS[key])
	if key.contains("copperanvil") or key.contains("dwarf") or key.contains("greatmaul"):
		return str(REGIONAL_HEAVY_GREATWEAPONS["copperanvil"])
	if key.contains("ironthorn") or key.contains("alpine") or key.contains("frost") or key.contains("greataxe"):
		return str(REGIONAL_HEAVY_GREATWEAPONS["ironthorn"])
	if key.contains("steppe") or key.contains("nomad") or key.contains("khan") or key.contains("nodachi"):
		return str(REGIONAL_HEAVY_GREATWEAPONS["steppe"])
	if key.contains("cinder") or key.contains("abyss") or key.contains("executioner"):
		return str(REGIONAL_HEAVY_GREATWEAPONS["cinder"])
	if key.contains("silverwoods") or key.contains("emerald_bough") or key.contains("elf") or key.contains("heartwood"):
		return str(REGIONAL_HEAVY_GREATWEAPONS["silverwoods"])
	return str(REGIONAL_HEAVY_GREATWEAPONS["morningstar"])


static func resolve_regional_offhand_relic(culture_or_role: String) -> String:
	var key: String = culture_or_role.strip_edges().to_lower()
	if REGIONAL_OFFHAND_RELICS.has(key):
		return str(REGIONAL_OFFHAND_RELICS[key])
	if key.contains("sunken_bell") or key.contains("mistfen") or key.contains("censer") or key.contains("friar") or key.contains("plague"):
		return str(REGIONAL_OFFHAND_RELICS["sunken_bell"])
	if key.contains("silver_spire") or key.contains("astral") or key.contains("armillary") or key.contains("astromancer") or key.contains("academy") or key.contains("orb"):
		return str(REGIONAL_OFFHAND_RELICS["silver_spire"])
	if key.contains("silverwoods") or key.contains("emerald_bough") or key.contains("druid") or key.contains("totem") or key.contains("bloom"):
		return str(REGIONAL_OFFHAND_RELICS["silverwoods"])
	if key.contains("copperanvil") or key.contains("dwarf") or key.contains("miner") or key.contains("delver") or key.contains("lamp"):
		return str(REGIONAL_OFFHAND_RELICS["copperanvil"])
	if key.contains("drow") or key.contains("underdark") or key.contains("chalice") or key.contains("warlock") or key.contains("cultist"):
		return str(REGIONAL_OFFHAND_RELICS["drow"])
	return str(REGIONAL_OFFHAND_RELICS["morningstar"])


static func resolve_regional_exotic_weapon(culture_or_role: String) -> String:
	var key: String = culture_or_role.strip_edges().to_lower()
	if REGIONAL_EXOTIC_MARTIAL_WEAPONS.has(key):
		return str(REGIONAL_EXOTIC_MARTIAL_WEAPONS[key])
	if key.contains("copperanvil") or key.contains("dwarf") or key.contains("war_pick") or key.contains("warpick") or key.contains("ironbreaker"):
		return str(REGIONAL_EXOTIC_MARTIAL_WEAPONS["copperanvil"])
	if key.contains("ironthorn") or key.contains("trench") or key.contains("vanguard") or key.contains("spiked_morningstar") or key.contains("spiked_mace"):
		return str(REGIONAL_EXOTIC_MARTIAL_WEAPONS["ironthorn"])
	if key.contains("silverwoods") or key.contains("emerald_bough") or key.contains("chakram") or key.contains("moonleaf") or key.contains("gale_dancer") or key.contains("elf"):
		return str(REGIONAL_EXOTIC_MARTIAL_WEAPONS["silverwoods"])
	if key.contains("sunspire") or key.contains("sultanate") or key.contains("desert") or key.contains("katar") or key.contains("push_dagger") or key.contains("duelist"):
		return str(REGIONAL_EXOTIC_MARTIAL_WEAPONS["sunspire"])
	if key.contains("deepwell") or key.contains("underdark") or key.contains("drow") or key.contains("amethyst") or key.contains("runeblade") or key.contains("rift_warden"):
		return str(REGIONAL_EXOTIC_MARTIAL_WEAPONS["deepwell"])
	return str(REGIONAL_EXOTIC_MARTIAL_WEAPONS["morningstar"])


static func resolve_regional_warhorn_or_standard(culture_or_role: String) -> String:
	var key: String = culture_or_role.strip_edges().to_lower()
	if REGIONAL_WARHORNS_AND_STANDARDS.has(key):
		return str(REGIONAL_WARHORNS_AND_STANDARDS[key])
	if key.contains("ironthorn") or key.contains("frost_ram") or key.contains("ram_warhorn") or key.contains("horn_blower"):
		return str(REGIONAL_WARHORNS_AND_STANDARDS["ironthorn"])
	if key.contains("copperanvil") or key.contains("dwarf") or key.contains("signal_trumpet") or key.contains("trumpeter") or key.contains("shieldwall"):
		return str(REGIONAL_WARHORNS_AND_STANDARDS["copperanvil"])
	if key.contains("silverwoods") or key.contains("emerald_bough") or key.contains("antler") or key.contains("glade") or key.contains("elf"):
		return str(REGIONAL_WARHORNS_AND_STANDARDS["silverwoods"])
	if key.contains("sunspire") or key.contains("sultanate") or key.contains("tugh") or key.contains("horse_tail") or key.contains("emirate"):
		return str(REGIONAL_WARHORNS_AND_STANDARDS["sunspire"])
	if key.contains("greyharbor") or key.contains("admiralty") or key.contains("ensign_pike") or key.contains("ensign") or key.contains("flagship"):
		return str(REGIONAL_WARHORNS_AND_STANDARDS["greyharbor"])
	if key.contains("morningstar") or key.contains("sunburst_warhorn") or key.contains("oliphant") or key.contains("vanguard_herald") or key.contains("warhorn") or key.contains("herald"):
		return str(REGIONAL_WARHORNS_AND_STANDARDS["morningstar"])
	return str(REGIONAL_WARHORNS_AND_STANDARDS["morningstar"])


static func resolve_regional_skirmisher_arm(culture_or_role: String) -> String:
	var key: String = culture_or_role.strip_edges().to_lower()
	if REGIONAL_SKIRMISHER_ARMS.has(key):
		return str(REGIONAL_SKIRMISHER_ARMS[key])
	if key.contains("ironthorn") or key.contains("francisca") or key.contains("throwing_axe") or key.contains("frost_skirmisher"):
		return str(REGIONAL_SKIRMISHER_ARMS["ironthorn"])
	if key.contains("silverwoods") or key.contains("emerald_bough") or key.contains("sai_blade") or key.contains("leafguard") or key.contains("glade_shadow"):
		return str(REGIONAL_SKIRMISHER_ARMS["silverwoods"])
	if key.contains("sunspire") or key.contains("sultanate") or key.contains("jambiya") or key.contains("dune_assassin"):
		return str(REGIONAL_SKIRMISHER_ARMS["sunspire"])
	if key.contains("copperanvil") or key.contains("dwarf") or key.contains("miners_hatchet") or key.contains("tunnel_ranger"):
		return str(REGIONAL_SKIRMISHER_ARMS["copperanvil"])
	if key.contains("greyharbor") or key.contains("boarding_dirk") or key.contains("parrying_dirk") or key.contains("corsair") or key.contains("naval"):
		return str(REGIONAL_SKIRMISHER_ARMS["greyharbor"])
	if key.contains("morningstar") or key.contains("main_gauche") or key.contains("sunburst") or key.contains("court_duelist") or key.contains("duelist"):
		return str(REGIONAL_SKIRMISHER_ARMS["morningstar"])
	return str(REGIONAL_SKIRMISHER_ARMS["morningstar"])


static func resolve_regional_elemental_grimoire(school_or_culture: String) -> String:
	var key: String = school_or_culture.strip_edges().to_lower()
	if REGIONAL_ELEMENTAL_GRIMOIRES.has(key):
		return str(REGIONAL_ELEMENTAL_GRIMOIRES[key])
	if key.contains("fire") or key.contains("pyromancy") or key.contains("pyromancer") or key.contains("ember_codex") or key.contains("cinder"):
		return str(REGIONAL_ELEMENTAL_GRIMOIRES["cinder_abyss"])
	if key.contains("frost") or key.contains("cryomancy") or key.contains("rime_tome") or key.contains("rime_weaver") or key.contains("ironthorn"):
		return str(REGIONAL_ELEMENTAL_GRIMOIRES["frostpeak"])
	if key.contains("lightning") or key.contains("stormcall") or key.contains("coil_folio") or key.contains("storm_artificer") or key.contains("copperanvil") or key.contains("dwarf"):
		return str(REGIONAL_ELEMENTAL_GRIMOIRES["copperanvil"])
	if key.contains("nature") or key.contains("verdant") or key.contains("bloom_codex") or key.contains("archdruid") or key.contains("druid") or key.contains("silverwoods") or key.contains("emerald_bough"):
		return str(REGIONAL_ELEMENTAL_GRIMOIRES["silverwoods"])
	if key.contains("shadow") or key.contains("umbral") or key.contains("eclipse") or key.contains("drow") or key.contains("underdark"):
		return str(REGIONAL_ELEMENTAL_GRIMOIRES["underdark"])
	if key.contains("arcane") or key.contains("astral") or key.contains("starchart") or key.contains("silver_spire") or key.contains("archmage"):
		return str(REGIONAL_ELEMENTAL_GRIMOIRES["silver_spire"])
	return str(REGIONAL_ELEMENTAL_GRIMOIRES["silver_spire"])


static func resolve_regional_sword(culture_or_role: String) -> String:
	var key: String = culture_or_role.strip_edges().to_lower()
	if REGIONAL_LONGSWORDS_AND_BLADES.has(key):
		return str(REGIONAL_LONGSWORDS_AND_BLADES[key])
	if key.contains("ironthorn") or key.contains("frostbite") or key.contains("broadsword") or key.contains("antler_quillon"):
		return str(REGIONAL_LONGSWORDS_AND_BLADES["ironthorn"])
	if key.contains("copperanvil") or key.contains("dwarf") or key.contains("gladius") or key.contains("shortsword") or key.contains("leaf_blade"):
		return str(REGIONAL_LONGSWORDS_AND_BLADES["copperanvil"])
	if key.contains("sunspire") or key.contains("sultanate") or key.contains("shamshir") or key.contains("saber") or key.contains("cavalier") or key.contains("desert"):
		return str(REGIONAL_LONGSWORDS_AND_BLADES["sunspire"])
	if key.contains("silverwoods") or key.contains("emerald_bough") or key.contains("estoc") or key.contains("rapier") or key.contains("moonleaf") or key.contains("elf"):
		return str(REGIONAL_LONGSWORDS_AND_BLADES["silverwoods"])
	if key.contains("greyharbor") or key.contains("admiral") or key.contains("basket_cutlass") or key.contains("cutlass") or key.contains("sailor") or key.contains("naval"):
		return str(REGIONAL_LONGSWORDS_AND_BLADES["greyharbor"])
	if key.contains("morningstar") or key.contains("dawnbreaker") or key.contains("arming_sword") or key.contains("sunburst"):
		return str(REGIONAL_LONGSWORDS_AND_BLADES["morningstar"])
	return str(REGIONAL_LONGSWORDS_AND_BLADES["morningstar"])


static func resolve_regional_mace_or_hammer(culture_or_role: String) -> String:
	var key: String = culture_or_role.strip_edges().to_lower()
	if REGIONAL_MACES_AND_WARHAMMERS.has(key):
		return str(REGIONAL_MACES_AND_WARHAMMERS[key])
	if key.contains("ironthorn") or key.contains("glacier_spiked") or key.contains("glacier_warden") or key.contains("glacier_morningstar") or key.contains("spiked_morningstar"):
		return str(REGIONAL_MACES_AND_WARHAMMERS["ironthorn"])
	if key.contains("copperanvil") or key.contains("dwarf") or key.contains("forge_warhammer") or key.contains("crowbeak") or key.contains("hearth_breaker") or key.contains("warhammer"):
		return str(REGIONAL_MACES_AND_WARHAMMERS["copperanvil"])
	if key.contains("sunspire") or key.contains("sultanate") or key.contains("solar_lotus") or key.contains("lotus_scepter") or key.contains("solar_vizier") or key.contains("scepter") or key.contains("desert"):
		return str(REGIONAL_MACES_AND_WARHAMMERS["sunspire"])
	if key.contains("silverwoods") or key.contains("emerald_bough") or key.contains("shillelagh") or key.contains("ironwood") or key.contains("thorn_druid") or key.contains("druid") or key.contains("elf"):
		return str(REGIONAL_MACES_AND_WARHAMMERS["silverwoods"])
	if key.contains("greyharbor") or key.contains("belaying_maul") or key.contains("belaying") or key.contains("boarding_maul") or key.contains("deck_bosun") or key.contains("bosun") or key.contains("sailor") or key.contains("naval"):
		return str(REGIONAL_MACES_AND_WARHAMMERS["greyharbor"])
	if key.contains("morningstar") or key.contains("flanged_mace") or key.contains("sun_paladin") or key.contains("sunburst_flanged") or key.contains("paladin") or key.contains("mace"):
		return str(REGIONAL_MACES_AND_WARHAMMERS["morningstar"])
	return str(REGIONAL_MACES_AND_WARHAMMERS["morningstar"])


static func resolve_equipped_motion_clip(item_id: String, fallback_action: String = "") -> String:
	var clean_item: String = item_id.strip_edges()
	if not clean_item.is_empty():
		var item_clip: String = ToolInstrumentMotion.resolve_clip_id_for_item(clean_item)
		if not item_clip.is_empty():
			return item_clip
	var clean_fallback: String = fallback_action.strip_edges()
	if not clean_fallback.is_empty():
		return ToolInstrumentMotion.resolve_clip_id_for_item(clean_fallback)
	return ""


static func apply_equipped_tool_or_instrument_motion(
	avatar_rig: Object,
	item_id: String,
	phase_t: float,
	weight: float = 1.0
) -> Dictionary:
	if avatar_rig == null or not is_instance_valid(avatar_rig) or not (avatar_rig is Node):
		return {"ok": false, "reason": "invalid_avatar_rig"}
	var clip_id: String = resolve_equipped_motion_clip(item_id)
	if clip_id.is_empty():
		return {"ok": false, "reason": "unknown_motion_clip", "item_id": item_id}
	return ToolInstrumentMotion.apply_to_avatar_rig(avatar_rig as Node, clip_id, phase_t, weight)


func _resolve_armory_weapon_mesh(weapon_id: String, profession_role: String = "", weapon_slot: String = "main_hand") -> Dictionary:
	var clean_id: String = weapon_id.strip_edges()
	var profile: Dictionary = Armory.profile(clean_id) if not clean_id.is_empty() else {}
	if profile.is_empty():
		var role_l: String = profession_role.strip_edges().to_lower()
		var id_l: String = clean_id.to_lower()
		var role_map: Dictionary = PROFESSION_ARMORY_WEAPONS.get(role_l, {}) as Dictionary
		var mapped_id: String = ""
		if id_l.contains("warhorn") or id_l.contains("signal_trumpet") or id_l.contains("tugh") or id_l.contains("ensign_pike") or id_l.contains("battle_standard"):
			mapped_id = resolve_regional_warhorn_or_standard(id_l if not id_l.is_empty() else role_l)
		elif id_l.contains("spear") or id_l.contains("pike") or id_l.contains("halberd"):
			mapped_id = str(role_map.get("spear", "c9_wpn_frostpass_armorbreak_pike"))
		elif id_l.contains("censer") or id_l.contains("armillary") or id_l.contains("totem") or id_l.contains("chalice") or id_l.contains("miners_lamp"):
			mapped_id = resolve_regional_offhand_relic(id_l if not id_l.is_empty() else role_l)
		elif id_l.contains("pyromancy") or id_l.contains("ember_codex") or id_l.contains("cryomancy") or id_l.contains("rime_tome") or id_l.contains("stormcall") or id_l.contains("coil_folio") or id_l.contains("bloom_codex") or id_l.contains("eclipse_grimoire") or id_l.contains("starchart_folio") or ((id_l.contains("grimoire") or id_l.contains("codex") or id_l.contains("tome") or id_l.contains("folio")) and (role_l.contains("pyromancer") or role_l.contains("frost") or role_l.contains("storm") or role_l.contains("druid") or role_l.contains("drow") or role_l.contains("archmage") or id_l.contains("fire") or id_l.contains("frost") or id_l.contains("lightning") or id_l.contains("nature") or id_l.contains("shadow") or id_l.contains("arcane"))):
			mapped_id = resolve_regional_elemental_grimoire(id_l if not id_l.is_empty() else role_l)
		elif id_l.contains("grimoire") or id_l.contains("focus"):
			mapped_id = resolve_regional_offhand_shield("silver_spire")
		elif id_l.contains("shield") or weapon_slot == "off_hand":
			mapped_id = str(role_map.get("off_hand", "c9_wpn_holycrest_gilt_towershield"))
		elif id_l.contains("crossbow") or id_l.contains("blunderbuss") or id_l.contains("javelin"):
			mapped_id = resolve_regional_ranged_weapon(id_l)
		elif id_l.contains("flail") or id_l.contains("war_pick") or id_l.contains("warpick") or id_l.contains("spiked_morningstar") or id_l.contains("chakram") or id_l.contains("katar") or id_l.contains("runeblade") or id_l.contains("exotic"):
			mapped_id = resolve_regional_exotic_weapon(id_l if not id_l.is_empty() else role_l)
		elif id_l.contains("flanged_mace") or id_l.contains("glacier_morningstar") or id_l.contains("forge_warhammer") or id_l.contains("lotus_scepter") or id_l.contains("shillelagh") or id_l.contains("belaying_maul") or id_l.contains("scepter") or ((id_l.contains("mace") or id_l.contains("warhammer") or id_l.contains("maul")) and (id_l.contains("morningstar") or id_l.contains("ironthorn") or id_l.contains("copperanvil") or id_l.contains("sunspire") or id_l.contains("silverwoods") or id_l.contains("greyharbor") or role_l.contains("paladin") or role_l.contains("warden") or role_l.contains("vizier") or role_l.contains("druid") or role_l.contains("bosun") or role_l.contains("sailor"))):
			mapped_id = resolve_regional_mace_or_hammer(id_l if not id_l.is_empty() else role_l)
		elif id_l.contains("hammer") or id_l.contains("mace"):
			mapped_id = "c2_wep_copperanvil_runic_warhammer"
		elif id_l.contains("bow"):
			mapped_id = "c2_wep_emeraldbough_heartwood_longbow"
		elif id_l.contains("staff"):
			mapped_id = "c9_wpn_astrolabe_brasshoop_staff"
		elif id_l.contains("lantern"):
			mapped_id = resolve_regional_offhand_relic("morningstar") if weapon_slot == "off_hand" else "c6_mhg_wep_lantern_shark_staff"
		elif (weapon_slot == "tool" or id_l.contains("tool")) and not resolve_artisan_guild_tool(role_l).is_empty():
			mapped_id = resolve_artisan_guild_tool(role_l)
		elif (id_l.contains("instrument") or role_l == "bard") and role_map.has("main_hand"):
			mapped_id = str(role_map.get("main_hand", ""))
		elif id_l.contains("bardiche") or id_l.contains("glaive") or id_l.contains("partisan") or id_l.contains("trident") or id_l.contains("polearm"):
			mapped_id = resolve_regional_polearm(id_l)
		elif id_l.contains("francisca") or id_l.contains("sai_blade") or id_l.contains("jambiya") or id_l.contains("miners_hatchet") or id_l.contains("boarding_dirk") or id_l.contains("parrying_dirk") or id_l.contains("main_gauche") or id_l.contains("throwing_axe") or id_l.contains("skirmisher"):
			mapped_id = resolve_regional_skirmisher_arm(id_l if not id_l.is_empty() else role_l)
		elif id_l.contains("arming_sword") or id_l.contains("broadsword") or id_l.contains("gladius") or id_l.contains("shortsword") or id_l.contains("shamshir") or id_l.contains("estoc") or id_l.contains("rapier") or id_l.contains("admiral_basket_cutlass") or id_l.contains("admiral_cutlass") or id_l.contains("dawnbreaker_arming") or id_l.contains("frostbite_broadsword") or (id_l.contains("saber") and not id_l.contains("nodachi")) or ((id_l.contains("sword") or id_l.contains("cutlass")) and (id_l.contains("greyharbor") or id_l.contains("sunspire") or id_l.contains("ironthorn") or id_l.contains("copperanvil") or id_l.contains("silverwoods") or id_l.contains("morningstar"))):
			mapped_id = resolve_regional_sword(id_l if not id_l.is_empty() else role_l)
		elif id_l.contains("dagger") or id_l.contains("kris") or id_l.contains("dirk") or id_l.contains("scimitar") or id_l.contains("cutlass") or id_l.contains("leafblade"):
			mapped_id = resolve_regional_agile_blade(id_l)
		elif id_l.contains("claymore") or id_l.contains("greatmaul") or id_l.contains("greataxe") or id_l.contains("nodachi") or id_l.contains("greatblade") or id_l.contains("greatweapon"):
			mapped_id = resolve_regional_heavy_greatweapon(id_l)
		elif not role_map.is_empty():
			mapped_id = str(role_map.get(weapon_slot, role_map.get("main_hand", "")))
		if not mapped_id.is_empty():
			profile = Armory.profile(mapped_id)
			if not profile.is_empty():
				clean_id = mapped_id
	if profile.is_empty():
		return {
			"ok": false,
			"source": "headless_fallback",
			"weapon_id": clean_id,
			"glb_path": "",
			"grip_m": Vector3.ZERO,
			"tip_m": Vector3.ZERO,
			"combat_set": "",
		}
	var glb_path: String = str(profile.get("glb_path", ""))
	var grip_v: Vector3 = FpGrip.vec3(profile.get("grip_m"), Vector3.ZERO)
	var axis_v: Vector3 = FpGrip.vec3(profile.get("axis_m"), Vector3.UP)
	var face_v: Vector3 = FpGrip.vec3(profile.get("face_m"), Vector3.BACK)
	var tip_raw: Variant = profile.get("tip_m", [])
	var tip_v: Vector3 = FpGrip.vec3(tip_raw, Vector3.ZERO) if (tip_raw is Array and (tip_raw as Array).size() >= 3) else Vector3.ZERO
	var combat_set: String = str(profile.get("combat_set", ""))
	var glb_node: Node3D = _load_armory_glb_node_safe(clean_id, glb_path)
	if glb_node != null:
		var basis: Basis = FpGrip.axes_basis(axis_v, face_v).inverse()
		glb_node.transform = FpGrip.at_contact(basis, grip_v, Vector3.ZERO)
		return {
			"ok": true,
			"source": "armory_glb",
			"node": glb_node,
			"weapon_id": clean_id,
			"glb_path": glb_path,
			"grip_m": grip_v,
			"tip_m": tip_v,
			"combat_set": combat_set,
		}
	return {
		"ok": false,
		"source": "headless_fallback",
		"weapon_id": clean_id,
		"glb_path": glb_path,
		"grip_m": grip_v,
		"tip_m": tip_v,
		"combat_set": combat_set,
	}


var _armory_hydrator: SeedAssetHydrator = null


func _load_armory_glb_node_safe(weapon_id: String, glb_path: String) -> Node3D:
	# Route directly through GLTFDocument / SeedAssetHydrator rather than
	# ResourceLoader.load("res://assets/catalog/*.glb"), which logs errors
	# whenever .godot/imported/*.scn is absent in headless or clean checkouts.
	var candidates: Array[String] = []
	if not glb_path.is_empty():
		candidates.append(glb_path)
	if not weapon_id.is_empty():
		candidates.append("res://assets/m1_samples/%s.glb" % weapon_id)
		candidates.append("res://assets/baked_catalog/%s.glb" % weapon_id)
	for cand: String in candidates:
		if not FileAccess.file_exists(cand):
			continue
		var raw_bytes: PackedByteArray = FileAccess.get_file_as_bytes(cand)
		if raw_bytes.size() < 20:
			continue
		var doc := GLTFDocument.new()
		var state := GLTFState.new()
		var base_dir: String = ProjectSettings.globalize_path(cand.get_base_dir())
		if doc.append_from_buffer(raw_bytes, base_dir, state) == OK:
			var generated: Node = doc.generate_scene(state)
			if generated is Node3D:
				return generated as Node3D
			if generated != null:
				generated.free()
	if not weapon_id.is_empty():
		if _armory_hydrator == null:
			_armory_hydrator = SeedAssetHydrator.new()
		var hyd_res: Dictionary = _armory_hydrator.hydrate_asset(
			weapon_id,
			null,
			Transform3D.IDENTITY,
			{
				"forbid_temp_fallback": true,
				"allow_registry_fallback": false,
				"enable_collision": false,
			}
		)
		if bool(hyd_res.get("ok", false)) and hyd_res.get("node") is Node3D:
			return hyd_res["node"] as Node3D
	return null


func _build_sculpted_weapon_mesh(is_hammer: bool) -> ArrayMesh:
	if is_hammer:
		return _build_sculpted_shell_mesh(0.085, 0.34, 0.065, 10)
	return _build_sculpted_shell_mesh(0.028, 0.56, 0.016, 8)


# ============================================================================
# Target Resolution, Metadata Sync & Catalog Helpers
# ============================================================================

func _resolve_mounted_item_target(actor: Dictionary, payload: Dictionary) -> Dictionary:
	var mounted_items: Dictionary = actor.get("mounted_items", {}) as Dictionary
	var req_inst: String = str(payload.get("item_instance_id", "")).strip_edges()
	if not req_inst.is_empty() and mounted_items.has(req_inst):
		return mounted_items[req_inst] as Dictionary

	var req_gid: String = str(payload.get("garment_id", payload.get("item_id", ""))).strip_edges()
	if not req_gid.is_empty():
		for rec_raw: Variant in mounted_items.values():
			var rec: Dictionary = rec_raw as Dictionary
			if str(rec.get("garment_id", "")) == req_gid:
				return rec

	var req_mount: String = str(payload.get("mount_slot", "")).strip_edges()
	if not req_mount.is_empty():
		for rec_raw: Variant in mounted_items.values():
			var rec: Dictionary = rec_raw as Dictionary
			if (rec.get("mount_slots", []) as Array).has(req_mount):
				return rec

	var req_host: String = str(payload.get("host_slot", "")).strip_edges()
	if req_host.is_empty():
		var leg: String = str(payload.get("slot", "")).strip_edges()
		if not leg.is_empty():
			req_host = str(_map_legacy_slot_to_v2(leg, "").get("host_slot", ""))
	if not req_host.is_empty():
		var best: Dictionary = {}
		var best_layer: int = -1
		for rec_raw: Variant in mounted_items.values():
			var rec: Dictionary = rec_raw as Dictionary
			if str(rec.get("host_slot", "")) == req_host:
				var lyr: int = int(rec.get("layer", 0))
				if lyr >= best_layer:
					best_layer = lyr
					best = rec
		if not best.is_empty():
			return best

	return {}


func _find_conflicting_mounted_item(actor: Dictionary, mount_slots: Array, layer: int) -> Dictionary:
	var mounted_items: Dictionary = actor.get("mounted_items", {}) as Dictionary
	for rec_raw: Variant in mounted_items.values():
		var rec: Dictionary = rec_raw as Dictionary
		var existing_mounts: Array = rec.get("mount_slots", []) as Array
		if _shares_exclusive_group(existing_mounts, mount_slots):
			return rec
		if int(rec.get("layer", 0)) == layer:
			for ms: Variant in mount_slots:
				if existing_mounts.has(ms):
					return rec
	return {}


func _find_conflicting_pinned_item(actor: Dictionary, mount_slots: Array, layer: int) -> Dictionary:
	var mounted_items: Dictionary = actor.get("mounted_items", {}) as Dictionary
	for rec_raw: Variant in mounted_items.values():
		var rec: Dictionary = rec_raw as Dictionary
		if not bool(rec.get("pinned", false)):
			continue
		var existing_mounts: Array = rec.get("mount_slots", []) as Array
		if _shares_exclusive_group(existing_mounts, mount_slots):
			return rec
		if int(rec.get("layer", 0)) == layer:
			for ms: Variant in mount_slots:
				if existing_mounts.has(ms):
					return rec
	return {}


func _shares_exclusive_group(mounts_a: Array, mounts_b: Array) -> bool:
	var groups_a: Dictionary = {}
	for ma_raw: Variant in mounts_a:
		var ma: String = str(ma_raw)
		var pol: Dictionary = CharacterAssembler.MOUNT_SLOT_POLICIES.get(ma, {}) as Dictionary
		var eg: String = str(pol.get("exclusive_group", ma))
		groups_a[eg] = true
	for mb_raw: Variant in mounts_b:
		var mb: String = str(mb_raw)
		var pol_b: Dictionary = CharacterAssembler.MOUNT_SLOT_POLICIES.get(mb, {}) as Dictionary
		var eg_b: String = str(pol_b.get("exclusive_group", mb))
		if groups_a.has(eg_b):
			return true
	return false


func _record_provenance(
	actor: Dictionary,
	event_type: String,
	item_id: String,
	inst_id: String,
	payload: Dictionary
) -> void:
	var rec: Dictionary = {
		"event_seq": int(actor.get("event_seq", 0)),
		"item_instance_id": inst_id,
		"item_id": item_id,
		"price_gold": int(payload.get("price_gold", 0)),
		"giver_id": str(payload.get("giver_id", "")),
	}
	if event_type == "purchase":
		(actor.get("purchase_history", []) as Array).append(rec)
	elif event_type == "gift":
		(actor.get("gift_history", []) as Array).append(rec)


func _prepare_fitted_body(actor: Dictionary) -> bool:
	if is_instance_valid(actor.get("fitted_body")):
		return true
	var rig: AvatarRig = actor.avatar_rig
	var race: String = actor.identity.race_id
	var body := Wardrobe.make_fitted_body(race, rig.skeleton)
	if body == null:
		return false
	# Keep the pre-composited head segment hidden so the canonical V7 Option-3
	# 1.25 cm voxel head, Option-B blinking eyes, warm chin AO & Option-A hair render cleanly.
	for child in body.get_children():
		if child is BoneAttachment3D and (child as BoneAttachment3D).bone_name == "head":
			(child as BoneAttachment3D).visible = false
	body.hide()
	rig.skeleton.add_child(body)
	var features := Wardrobe.mount_species_features(rig, rig.skeleton, race)
	if not features.ok:
		body.free()
		return false
	actor["fitted_body"] = body
	actor["species_feature"] = features.get("node")
	if is_instance_valid(actor.species_feature):
		actor.species_feature.hide()
	return true


func _show_fitted_body(actor: Dictionary, enabled: bool) -> void:
	if not is_instance_valid(actor.get("fitted_body")):
		return
	actor.fitted_body.visible = enabled
	if is_instance_valid(actor.species_feature):
		actor.species_feature.visible = enabled
	var host: Node3D = actor.host_node
	if is_instance_valid(host) and host.has_meta("npc_exported_visual"):
		var original: Node3D = host.get_meta("npc_exported_visual")
		if is_instance_valid(original):
			original.visible = not enabled
	# Keep the canonical V7 Option-3 head, eyes, warm chin AO, hair & beard visible at all times.
	for child in actor.fitted_body.get_children():
		if child is BoneAttachment3D and (child as BoneAttachment3D).bone_name == "head":
			(child as BoneAttachment3D).visible = false


func _refresh_actor_metadata(actor: Dictionary) -> void:
	var identity: Dictionary = actor.get("identity", {}) as Dictionary
	var mounted_items: Dictionary = actor.get("mounted_items", {}) as Dictionary
	var piece_ids: Array[String] = []
	var has_surcoat: bool = false
	var active_headwear: String = ""
	var has_authored := false
	for rec_raw: Variant in mounted_items.values():
		var rec: Dictionary = rec_raw as Dictionary
		if rec.get("source") == Outfit.SOURCE:
			has_authored = true
		if actor.has("restored_dyes"):
			var lease: Dictionary = actor.wearable_fitter.get_v2_mount_record(rec.item_instance_id)
			for part: Node in lease.get("mounted_nodes", []):
				if rec.source == Outfit.SOURCE:
					Wardrobe.apply_dyes_to_mount(part, rec.garment_id, actor.restored_dyes)
				else:
					actor.avatar_rig.apply_palette_to_subtree(part, actor.palette_overrides)
		var gid: String = str(rec.get("garment_id", ""))
		piece_ids.append(gid)
		if gid == CHANCELLOR_SURCOAT_ID:
			has_surcoat = true
		if str(rec.get("host_slot", "")) == "headwear_hat":
			active_headwear = gid
	piece_ids.sort()
	# Always show canonical V7 fitted body (with pre-composited head hidden and live
	# Option-3 voxel head mounted) and keep any legacy welded npc_exported_visual hidden.
	_show_fitted_body(actor, true)
	var rig_sync: AvatarRig = actor.get("avatar_rig", null) as AvatarRig
	var asm_sync: CharacterAssembler = actor.get("assembler", null) as CharacterAssembler
	if is_instance_valid(rig_sync) and is_instance_valid(rig_sync.skeleton) and is_instance_valid(asm_sync):
		Wardrobe.sync_body_occlusion(rig_sync.skeleton, asm_sync.get_body_mask_refcounts(), str(identity.get("race_id", "")))

	var weapon_ids: Array[String] = []
	for w_raw: Variant in (actor.get("mounted_weapons", {}) as Dictionary).values():
		if w_raw is Dictionary:
			weapon_ids.append(str((w_raw as Dictionary).get("item_id", "")))
	weapon_ids.sort()

	var sig: String = "%s|%s|%s|%d|%s|%s|%s|%s|%s|%s|%s|%s" % [
		str(identity.get("race_id", "")),
		str(identity.get("face_preset_id", "")),
		str(identity.get("hairstyle_id", "")),
		int(identity.get("height_cm", 176)),
		str(identity.get("skin_palette_id", "")),
		str(identity.get("hair_palette_id", "")),
		str(identity.get("iris_palette_id", "")),
		str(identity.get("outfit_id", "")),
		str(identity.get("dye_palette_id", "")),
		active_headwear,
		str(identity.get("beard_id", "")),
		",".join(piece_ids) + (";" + ",".join(weapon_ids) if not weapon_ids.is_empty() else ""),
	]
	actor["visual_signature"] = sig

	var host_node: Node3D = actor.get("host_node", null) as Node3D
	if host_node != null and is_instance_valid(host_node):
		host_node.set_meta("appearance_v2", true)
		host_node.set_meta("canonical_v7", true)
		host_node.set_meta("style_id", CANONICAL_STYLE_ID)
		host_node.set_meta("legacy_fallback_active", false)
		host_node.set_meta("v7_option3_head", bool((actor.get("v7_head_report", {}) as Dictionary).get("ok", false)))
		host_node.set_meta("v7_option_b_blink", true)
		host_node.set_meta("v7_sub_chin_ao", true)
		host_node.set_meta("npc_id", str(actor.get("npc_id", "")))
		host_node.set_meta("is_named_npc", bool(identity.get("is_named_npc", false)))
		host_node.set_meta("culture_id", str(identity.get("culture_id", "")))
		host_node.set_meta("sex", str(identity.get("sex", "male")))
		host_node.set_meta("age_cohort", str(identity.get("age_cohort", "adult")))
		host_node.set_meta("eyebrow_id", str(identity.get("eyebrow_id", "")))
		host_node.set_meta("eye_shape_id", str(identity.get("eye_shape_id", "")))
		host_node.set_meta("nose_style_id", str(identity.get("nose_style_id", "")))
		host_node.set_meta("mouth_style_id", str(identity.get("mouth_style_id", "")))
		host_node.set_meta("lip_palette_id", str(identity.get("lip_palette_id", "")))
		host_node.set_meta("beard_id", str(identity.get("beard_id", "")))
		host_node.set_meta("head_scale_mul", float(identity.get("head_scale_mul", 1.0)))
		host_node.set_meta("posture_stoop_deg", float(identity.get("posture_stoop_deg", 0.0)))
		host_node.set_meta("profession_id", str(identity.get("profession_id", "")))
		host_node.set_meta("stat_profile_id", str(identity.get("stat_profile_id", "")))
		host_node.set_meta("hostile_variant_id", str(identity.get("hostile_variant_id", "")))
		host_node.set_meta("outfit_id", str(identity.get("outfit_id", "")))
		host_node.set_meta("outfit_plan", str(identity.get("outfit_plan", "")))
		host_node.set_meta("dye_palette_id", str(identity.get("dye_palette_id", "")))
		host_node.set_meta("face_preset_id", str(identity.get("face_preset_id", "")))
		host_node.set_meta("face_style", str(identity.get("face_style", DEFAULT_FACE_STYLE)))
		host_node.set_meta("hairstyle_id", str(identity.get("hairstyle_id", "")))
		host_node.set_meta("height_cm", int(identity.get("height_cm", 176)))
		host_node.set_meta("visual_signature", sig)
		host_node.set_meta("option3_signature", str(identity.get("option3_signature", "")))
		host_node.set_meta("option3_presets", (identity.get("option3_presets", {}) as Dictionary).duplicate(true))
		host_node.set_meta("v7_style_version", str(identity.get("v7_style_version", "v7_hybrid_final_v1")))
		host_node.set_meta("outfitted", mounted_items.size() >= 1)
		host_node.set_meta("wearable_count", mounted_items.size())
		host_node.set_meta("has_chancellor_surcoat", has_surcoat)
		host_node.set_meta("v7_pure_human_eligible", bool(identity.get("v7_pure_human_eligible", false)))
		host_node.set_meta("v7_traveler_wearable_id", str(identity.get("v7_traveler_wearable_id", "")))
		host_node.set_meta("pinned_signature_items", (identity.get("pinned_signature_items", []) as Array).duplicate())


func apply_demographic_rig_scale(
	avatar_rig: AvatarRig,
	identity_or_appearance: Dictionary,
	uniform_fit: bool = false
) -> Dictionary:
	_ensure_catalogs_loaded()
	if avatar_rig == null or not is_instance_valid(avatar_rig):
		return {"ok": false}
	var age_cohort: String = str(identity_or_appearance.get("age_cohort", "adult")).strip_edges().to_lower()
	var sex_v: String = str(identity_or_appearance.get("sex", "male")).strip_edges().to_lower()
	var cohort_rule: Dictionary = (_demographic_rules.get("age_cohorts", {}) as Dictionary).get(age_cohort, {}) as Dictionary
	var h_scale: float = float(identity_or_appearance.get("height_scale", float(identity_or_appearance.get("height_permille", 1000)) * 0.001))
	h_scale = clampf(h_scale, 0.58, 1.16)
	var head_mul: float = float(identity_or_appearance.get("head_scale_mul", cohort_rule.get("head_scale_mul", 1.0)))
	head_mul = clampf(head_mul, 0.90, 1.25)
	var stoop_deg: float = float(identity_or_appearance.get("posture_stoop_deg", cohort_rule.get("posture_stoop_deg", 0.0)))
	if uniform_fit:
		avatar_rig.scale = Vector3.ONE * h_scale
	else:
		var shoulder_scale: float = float(identity_or_appearance.get("shoulder_permille", 1000)) / 1000.0
		var xz_scale: float = clampf(h_scale * 0.96, 0.58, 0.78) if age_cohort == "child" else clampf(0.5 + 0.5 * shoulder_scale, 0.85, 1.18)
		avatar_rig.scale = Vector3(xz_scale, h_scale, xz_scale)
	if avatar_rig.skeleton != null:
		var head_idx: int = avatar_rig.skeleton.find_bone("head")
		if head_idx >= 0:
			avatar_rig.skeleton.set_bone_pose_scale(head_idx, Vector3.ONE * head_mul)
	apply_demographic_posture(avatar_rig, stoop_deg, false)
	avatar_rig.set_meta("sex", sex_v)
	avatar_rig.set_meta("age_cohort", age_cohort)
	avatar_rig.set_meta("demographic_height_scale", h_scale)
	avatar_rig.set_meta("head_scale_mul", head_mul)
	avatar_rig.set_meta("posture_stoop_deg", stoop_deg)
	return {
		"ok": true,
		"height_scale": h_scale,
		"head_scale_mul": head_mul,
		"posture_stoop_deg": stoop_deg,
	}


func apply_demographic_posture(avatar_rig: AvatarRig, stoop_deg: float, additive: bool = true) -> void:
	if avatar_rig == null or not is_instance_valid(avatar_rig) or avatar_rig.skeleton == null:
		return
	var skel: Skeleton3D = avatar_rig.skeleton
	var clamped_deg: float = clampf(stoop_deg, 0.0, 18.0)
	var spine_idx: int = skel.find_bone("spine")
	var chest_idx: int = skel.find_bone("chest")
	if clamped_deg <= 0.01:
		if not additive:
			if spine_idx >= 0:
				skel.set_bone_pose_rotation(spine_idx, Quaternion.IDENTITY)
			if chest_idx >= 0:
				skel.set_bone_pose_rotation(chest_idx, Quaternion.IDENTITY)
		return
	var spine_pitch: float = deg_to_rad(clamped_deg * 0.55)
	var chest_pitch: float = deg_to_rad(clamped_deg * 0.45)
	var spine_q: Quaternion = Quaternion(Vector3.RIGHT, spine_pitch)
	var chest_q: Quaternion = Quaternion(Vector3.RIGHT, chest_pitch)
	if spine_idx >= 0:
		var base_s: Quaternion = Quaternion.IDENTITY
		if additive:
			base_s = Quaternion.from_euler(avatar_rig.get_bone_pose_euler("spine")) if avatar_rig.bone_pose_eulers.has("spine") else skel.get_bone_pose_rotation(spine_idx)
		skel.set_bone_pose_rotation(spine_idx, base_s * spine_q)
	if chest_idx >= 0:
		var base_c: Quaternion = Quaternion.IDENTITY
		if additive:
			base_c = Quaternion.from_euler(avatar_rig.get_bone_pose_euler("chest")) if avatar_rig.bone_pose_eulers.has("chest") else skel.get_bone_pose_rotation(chest_idx)
		skel.set_bone_pose_rotation(chest_idx, base_c * chest_q)


func _resolve_settlement_archetype(raw_name: String) -> String:
	var archetypes: Dictionary = _demographic_rules.get("settlement_archetypes", {}) as Dictionary
	var default_arch: String = str(_demographic_rules.get("defaultSettlementArchetype", "capital"))
	var clean: String = raw_name.strip_edges().to_lower()
	if clean.is_empty():
		return default_arch
	if archetypes.has(clean):
		return clean
	var aliases: Dictionary = _demographic_rules.get("settlement_archetype_aliases", {}) as Dictionary
	var mapped: String = str(aliases.get(clean, "")).strip_edges().to_lower()
	if not mapped.is_empty() and archetypes.has(mapped):
		return mapped
	return default_arch


func _pick_demographic_ratio_key(ordered_keys: Array, ratios: Dictionary, hash_tag: String, fallback: String) -> String:
	var total: int = 0
	var items: Array = []
	for k_v: Variant in ordered_keys:
		var k: String = str(k_v)
		var w: int = int(round(float(ratios.get(k, 0.0)) * 10000.0))
		if w > 0:
			items.append({"id": k, "w": w})
			total += w
	if items.is_empty() or total <= 0:
		return fallback
	return str(_pick_weighted_dict(items, "w", hash_tag).get("id", fallback))


func _find_palette_by_id(pool: Array, target_id: String) -> Dictionary:
	if target_id.is_empty():
		return {}
	for item_raw: Variant in pool:
		if item_raw is Dictionary and str((item_raw as Dictionary).get("id", "")) == target_id:
			return item_raw as Dictionary
	return {}


static func _matches_any_demographic_keyword(text: String, keywords: Array) -> bool:
	if keywords.is_empty():
		return false
	var low: String = text.to_lower()
	for kw_v: Variant in keywords:
		var kw: String = str(kw_v).to_lower()
		if not kw.is_empty() and low.contains(kw):
			return true
	return false


func _ensure_catalogs_loaded() -> void:
	if _catalogs_loaded:
		return
	_catalogs_loaded = true
	_demographic_rules = _load_character_json("npc_demographic_rules.v1.json")
	_v7_presets_by_pool.clear()
	_v7_preset_index.clear()
	var v7_section: Dictionary = _demographic_rules.get("v7_pure_human_presets", {}) as Dictionary
	for pool_key: String in PopulationRegistryScript.V7_PRESET_POOL_KEYS:
		var bucket: Array[Dictionary] = []
		for raw_item: Variant in (v7_section.get(pool_key, []) as Array):
			if not (raw_item is Dictionary):
				continue
			var item: Dictionary = (raw_item as Dictionary).duplicate(true)
			var iid: String = str(item.get("id", "")).strip_edges()
			if iid.is_empty():
				continue
			item["_pool_key"] = pool_key
			bucket.append(item)
			_v7_preset_index[iid] = item
		_v7_presets_by_pool[pool_key] = bucket

	var cw: Dictionary = _load_character_json("cultural_wardrobes.json")
	for od_raw: Variant in (cw.get("outfitDefinitions", []) as Array):
		if od_raw is Dictionary:
			var od: Dictionary = od_raw as Dictionary
			var oid: String = str(od.get("id", "")).strip_edges()
			if not oid.is_empty():
				_outfit_defs_by_id[oid] = od
				for piece: Dictionary in od.get("pieces", []):
					_cultural_base_slots[piece.garmentId] = piece.hostSlot
	_cultural_pools = (cw.get("culturalPools", []) as Array).duplicate(true)
	_accessory_pools = (cw.get("accessoryPools", {}) as Dictionary).duplicate(true)

	var ps: Dictionary = _load_character_json("palette_sets.json")
	_skin_palettes = (ps.get("skinPalettes", []) as Array).duplicate(true)
	_hair_palettes = (ps.get("hairPalettes", []) as Array).duplicate(true)
	_iris_palettes = (ps.get("eyeIrisPalettes", []) as Array).duplicate(true)
	_brow_palettes = (ps.get("browPalettes", []) as Array).duplicate(true)
	for dp_raw: Variant in (ps.get("regionalDyePalettes", []) as Array):
		if dp_raw is Dictionary:
			var dp: Dictionary = dp_raw as Dictionary
			var dpid: String = str(dp.get("id", "")).strip_edges()
			if not dpid.is_empty():
				_dye_palettes_by_id[dpid] = dp
	_face_presets = (ps.get("facePresets", []) as Array).duplicate(true)
	_hairstyles = (ps.get("hairstyles", []) as Array).duplicate(true)
	_eyebrows = (ps.get("eyebrows", []) as Array).duplicate(true)
	_beards = (ps.get("beards", []) as Array).duplicate(true)
	_surface_marks = (ps.get("surfaceMarks", []) as Array).duplicate(true)

	var fp: Dictionary = _load_character_json("face_profiles.json")
	_ear_horns = (fp.get("earHornAttachments", {}) as Dictionary).duplicate(true)
	_eye_shapes = _dict_to_weighted_pool(fp.get("eyeShapes", {}) as Dictionary, 10)
	_nose_styles = _dict_to_weighted_pool(fp.get("noseStyles", {}) as Dictionary, 10)
	_mouth_styles = _dict_to_weighted_pool(fp.get("mouthStyles", {}) as Dictionary, 10)
	_face_accessories_3d = _dict_to_weighted_pool(fp.get("faceAccessories", {}) as Dictionary, 10)
	_append_missing_pool_entries(_face_presets, fp.get("facePresets", {}) as Dictionary, 10)
	_append_missing_pool_entries(_hairstyles, fp.get("hairstyles", {}) as Dictionary, 10)
	_append_missing_pool_entries(_eyebrows, fp.get("eyebrows", {}) as Dictionary, 10)
	_append_missing_pool_entries(_beards, fp.get("beards", {}) as Dictionary, 8)
	_append_missing_pool_entries(_surface_marks, fp.get("tattooScars", {}) as Dictionary, 6)

	var so: Dictionary = _load_character_json("steppe_outfits.json")
	_steppe_outfits = (so.get("outfitPresets", {}) as Dictionary).duplicate(true)
	_steppe_wearables = (so.get("wearablePieces", {}) as Dictionary).duplicate(true)

	var bp: Dictionary = _load_character_json("body_profiles.json")
	var rps: Dictionary = bp.get("raceProfiles", {}) as Dictionary
	for rid_raw: Variant in rps.keys():
		var rid: String = str(rid_raw).strip_edges()
		if rps[rid_raw] is Dictionary:
			_race_profiles_by_id[rid] = (rps[rid_raw] as Dictionary).duplicate(true)

	var rp: Dictionary = _load_character_json("rig_profiles.json")
	for pr_raw: Variant in (rp.get("playableRaces", []) as Array):
		if pr_raw is Dictionary:
			var pr: Dictionary = pr_raw as Dictionary
			var rid: String = str(pr.get("raceId", "")).strip_edges()
			if not rid.is_empty() and not _race_profiles_by_id.has(rid):
				_race_profiles_by_id[rid] = pr


func _load_character_json(filename: String) -> Dictionary:
	var candidates: Array[String] = [
		ProjectSettings.globalize_path("res://../data/characters/" + filename),
		ProjectSettings.globalize_path("res://data/characters/" + filename),
		"res://../data/characters/" + filename,
		"res://data/characters/" + filename,
	]
	for path: String in candidates:
		if FileAccess.file_exists(path):
			var raw: String = FileAccess.get_file_as_string(path)
			var parsed: Variant = JSON.parse_string(raw)
			if parsed is Dictionary:
				return parsed as Dictionary
	return {}


static func _dict_to_weighted_pool(source: Dictionary, default_weight: int = 10) -> Array:
	var out: Array = []
	var keys: Array = source.keys()
	keys.sort()
	for k_raw: Variant in keys:
		var k: String = str(k_raw).strip_edges()
		if k.is_empty():
			continue
		var entry: Dictionary = {}
		if source[k_raw] is Dictionary:
			entry = (source[k_raw] as Dictionary).duplicate(true)
		entry["id"] = k
		entry["weight"] = int(entry.get("weight", default_weight))
		out.append(entry)
	return out


static func _append_missing_pool_entries(target: Array, source: Dictionary, default_weight: int = 10) -> void:
	var existing: Dictionary = {}
	for item_raw: Variant in target:
		if item_raw is Dictionary and (item_raw as Dictionary).get("id", null) != null:
			existing[str((item_raw as Dictionary)["id"])] = true
	var keys: Array = source.keys()
	keys.sort()
	for k_raw: Variant in keys:
		var k: String = str(k_raw).strip_edges()
		if k.is_empty() or existing.has(k):
			continue
		var entry: Dictionary = {}
		if source[k_raw] is Dictionary:
			entry = (source[k_raw] as Dictionary).duplicate(true)
		entry["id"] = k
		entry["weight"] = int(entry.get("weight", default_weight))
		target.append(entry)
		existing[k] = true


func _extract_stable_id(spec: Dictionary) -> String:
	for k: String in ["stable_npc_id", "npc_id", "id", "actor_id"]:
		if spec.has(k):
			var v: String = str(spec[k]).strip_edges()
			if not v.is_empty():
				return v
	return "npc_unnamed"


func _infer_culture_from_context(district_id: String, role: String, entry_id: String) -> String:
	var d: String = district_id.to_lower()
	var r: String = role.to_lower()
	var e: String = entry_id.to_lower()
	if d.contains("steppe") or d.contains("khanate") or d.contains("nomad") or e.contains("steppe") or r == "falconer" or r == "scout":
		return "steppe_nomad"
	if d.contains("copper") or r == "blacksmith" or e.contains("copperanvil"):
		return "copperanvil"
	if d.contains("emerald") or r == "ranger":
		return "emerald_bough"
	if d.contains("ironthorn") or e.contains("ironthorn"):
		return "ironthorn"
	if d.contains("mistfen") or r == "alchemist":
		return "mistfen"
	if d.contains("morningstar") or d.contains("citadel"):
		return "freeport"
	return "freeport"


func _normalize_pool_role(raw_role: String, culture_id: String, is_named: bool) -> String:
	var r: String = raw_role.strip_edges().to_lower()
	match r:
		"blacksmith", "mill_overseer", "smith", "artisan", "forge":
			return "smith"
		"harbor_merchant", "harbor", "sailor", "dockwright", "boatman", "fisher":
			return "harbor" if culture_id == "freeport" else "merchant"
		"merchant", "trader", "shopkeeper", "innkeeper", "caravan":
			return "merchant"
		"town_guard", "guard", "watch", "sentinel", "warden":
			return "guard" if culture_id != "steppe_nomad" else "scout"
		"scholar", "scribe", "mage", "archivist":
			return "scholar" if culture_id == "freeport" else "civilian"
		"falconer":
			return "falconer" if culture_id == "steppe_nomad" else "guard"
		"scout", "rider", "nomad_scout":
			return "scout" if culture_id == "steppe_nomad" else "guard"
		"guild_master", "chancellor":
			return "chancellor" if is_named else "merchant"
		"ranger":
			return "ranger" if culture_id == "emerald_bough" else "scout"
		"alchemist":
			return "alchemist" if culture_id == "mistfen" else "scholar"
		_:
			return "civilian"


func _resolve_cultural_pool(culture_id: String, pool_role: String, allow_chancellor: bool) -> Dictionary:
	var safe_role: String = pool_role
	if safe_role == "chancellor" and not allow_chancellor:
		safe_role = "merchant"
	for p_raw: Variant in _cultural_pools:
		var p: Dictionary = p_raw as Dictionary
		if str(p.get("cultureId", "")) == culture_id and str(p.get("role", "")) == safe_role:
			return p
	for p_raw: Variant in _cultural_pools:
		var p: Dictionary = p_raw as Dictionary
		if str(p.get("cultureId", "")) == culture_id:
			if str(p.get("role", "")) == "chancellor" and not allow_chancellor:
				continue
			return p
	for p_raw: Variant in _cultural_pools:
		var p: Dictionary = p_raw as Dictionary
		if str(p.get("cultureId", "")) == "freeport" and str(p.get("role", "")) == "civilian":
			return p
	return _cultural_pools[0] as Dictionary if not _cultural_pools.is_empty() else {}


func _pick_accessory_from_pool(pool_id: String, traits: Array, hash_tag: String) -> Dictionary:
	if pool_id.is_empty() or not _accessory_pools.has(pool_id):
		return {}
	var raw_pool: Array = _accessory_pools[pool_id] as Array
	var eligible: Array = []
	for item_raw: Variant in raw_pool:
		if not (item_raw is Dictionary):
			continue
		var item: Dictionary = item_raw as Dictionary
		var excl: Array = item.get("excludedTraits", []) as Array
		var blocked: bool = false
		for t: Variant in excl:
			if traits.has(t):
				blocked = true
				break
		if not blocked:
			eligible.append(item)
	if eligible.is_empty():
		return {}
	return _pick_weighted_dict(eligible, "weight", hash_tag)


func _filter_by_parent_race(items: Array, parent_race_id: String) -> Array:
	var out: Array = []
	for item_raw: Variant in items:
		if not (item_raw is Dictionary):
			continue
		var item: Dictionary = item_raw as Dictionary
		var allowed: Array = item.get("allowedParentRaces", []) as Array
		if allowed.is_empty() or allowed.has(parent_race_id):
			out.append(item)
	if out.is_empty():
		return items.duplicate()
	return out


func _normalize_piece_spec(
	garment_id: String,
	host_slot: String,
	mount_slots: Array,
	layer: int,
	pinned: bool,
	source: String
) -> Dictionary:
	var norm_mounts: Array = []
	for ms: Variant in mount_slots:
		var s: String = str(ms).strip_edges()
		if not s.is_empty():
			norm_mounts.append(s)
	if norm_mounts.is_empty():
		norm_mounts = ["outer_top"]
	return {
		"garment_id": garment_id,
		"host_slot": host_slot,
		"mount_slots": norm_mounts,
		"layer": clampi(layer, 1, 4),
		"pinned": pinned,
		"source": source,
	}


func _insert_piece_non_conflicting(
	ordered_pieces: Array[Dictionary],
	pieces_by_key: Dictionary,
	piece: Dictionary,
	replace_existing: bool
) -> void:
	var mount_slots: Array = piece.get("mount_slots", []) as Array
	var layer: int = int(piece.get("layer", 2))
	var conflicting_indices: Array[int] = []
	for i: int in range(ordered_pieces.size()):
		var existing: Dictionary = ordered_pieces[i]
		var ex_mounts: Array = existing.get("mount_slots", []) as Array
		if _shares_exclusive_group(ex_mounts, mount_slots) or (int(existing.get("layer", 0)) == layer and _arrays_intersect(ex_mounts, mount_slots)):
			conflicting_indices.append(i)
	if not conflicting_indices.is_empty():
		if not replace_existing:
			return
		conflicting_indices.reverse()
		for idx: int in conflicting_indices:
			ordered_pieces.remove_at(idx)
	ordered_pieces.append(piece)
	for ms: Variant in mount_slots:
		pieces_by_key[str(ms)] = piece


func _arrays_intersect(a: Array, b: Array) -> bool:
	for x: Variant in a:
		if b.has(x):
			return true
	return false


func _looks_like_weapon(item_id: String, slot_hint: String) -> bool:
	var s: String = slot_hint.strip_edges().to_lower()
	if s == "main_hand" or s == "off_hand" or s == "weapon":
		return true
	var low: String = item_id.to_lower()
	return low.contains("_wpn_") or low.contains("_wep_") or low.contains("sword") or low.contains("warhammer") or low.contains("dagger") or low.contains("bow") or low.contains("spear")


func _map_legacy_slot_to_v2(legacy_slot: String, garment_id: String) -> Dictionary:
	var s: String = legacy_slot.strip_edges().to_lower()
	var g: String = garment_id.to_lower()
	match s:
		"cloak", "cape", "back":
			return {"host_slot": "cloak_backpiece", "mount_slots": ["cape"], "layer": 4}
		"head", "hat", "headwear", "headwear_hat":
			if g.contains("helm"):
				return {"host_slot": "headwear_hat", "mount_slots": ["helmet"], "layer": 3}
			return {"host_slot": "headwear_hat", "mount_slots": ["hat"], "layer": 2}
		"helmet":
			return {"host_slot": "headwear_hat", "mount_slots": ["helmet"], "layer": 3}
		"feet", "boots", "shoes", "footwear", "footwear_shoes":
			return {"host_slot": "footwear_shoes", "mount_slots": ["foot.L", "foot.R"], "layer": 2}
		"legs", "lower", "pants", "trousers", "lower_outfit":
			return {"host_slot": "lower_outfit", "mount_slots": ["outer_bottom"], "layer": 2}
		"waist", "belt", "sash", "waist_ornament":
			return {"host_slot": "waist_ornament", "mount_slots": ["belt"], "layer": 3}
		"gloves", "bracers", "hands":
			if g.contains("bracer"):
				return {"host_slot": "gloves", "mount_slots": ["bracer.L", "bracer.R"], "layer": 3}
			return {"host_slot": "gloves", "mount_slots": ["glove.L", "glove.R"], "layer": 2}
		"face", "face_accessory":
			return {"host_slot": "face_accessory", "mount_slots": ["eyes"], "layer": 2}
		"under_top":
			return {"host_slot": "upper_outfit", "mount_slots": ["under_top"], "layer": 1}
		"armor_chest":
			return {"host_slot": "upper_outfit", "mount_slots": ["armor_chest"], "layer": 3}
		_:
			return _infer_garment_slots(garment_id)


func _infer_garment_slots(garment_id: String) -> Dictionary:
	if _steppe_wearables.has(garment_id):
		var sw: Dictionary = _steppe_wearables[garment_id] as Dictionary
		return {
			"host_slot": str(sw.get("hostSlot", "upper_outfit")),
			"mount_slots": (sw.get("mountSlots", ["outer_top"]) as Array).duplicate(),
			"layer": int(sw.get("layer", 2)),
		}
	for od_raw: Variant in _outfit_defs_by_id.values():
		var od: Dictionary = od_raw as Dictionary
		for p_raw: Variant in (od.get("pieces", []) as Array):
			var p: Dictionary = p_raw as Dictionary
			if str(p.get("garmentId", "")) == garment_id:
				return {
					"host_slot": str(p.get("hostSlot", "upper_outfit")),
					"mount_slots": (p.get("mountSlots", ["outer_top"]) as Array).duplicate(),
					"layer": int(p.get("layer", 2)),
				}
	var low: String = garment_id.to_lower()
	if low.contains("helm"):
		return {"host_slot": "headwear_hat", "mount_slots": ["helmet"], "layer": 3}
	if low.contains("hat") or low.contains("cap") or low.contains("beret") or low.contains("hood") or low.contains("cowl") or low.contains("ushanka") or low.contains("tricorn") or low.contains("headband"):
		return {"host_slot": "headwear_hat", "mount_slots": ["hat"], "layer": 2}
	if low.contains("circlet") or low.contains("crown"):
		return {"host_slot": "headwear_hat", "mount_slots": ["crown"], "layer": 2}
	if low.contains("cape") or low.contains("cloak") or low.contains("mantle") or low.contains("slicker") or low.contains("windrobe"):
		return {"host_slot": "cloak_backpiece", "mount_slots": ["cape"], "layer": 4}
	if low.contains("quiver"):
		return {"host_slot": "cloak_backpiece", "mount_slots": ["back_accessory"], "layer": 4}
	if low.contains("boot") or low.contains("shoe") or low.contains("sandal") or low.contains("brogue") or low.contains("wader"):
		return {"host_slot": "footwear_shoes", "mount_slots": ["foot.L", "foot.R"], "layer": 2}
	if low.contains("trouser") or low.contains("breeches") or low.contains("pants") or low.contains("chap") or low.contains("slacks"):
		return {"host_slot": "lower_outfit", "mount_slots": ["outer_bottom"], "layer": 2}
	if low.contains("skirt") or low.contains("kilt"):
		return {"host_slot": "lower_outfit", "mount_slots": ["skirt"], "layer": 2}
	if low.contains("greaves"):
		return {"host_slot": "lower_outfit", "mount_slots": ["greaves"], "layer": 3}
	if low.contains("belt") or low.contains("sash") or low.contains("holster") or low.contains("flask") or low.contains("pendant"):
		return {"host_slot": "waist_ornament", "mount_slots": ["belt"], "layer": 3}
	if low.contains("bracer"):
		return {"host_slot": "gloves", "mount_slots": ["bracer.L", "bracer.R"], "layer": 3}
	if low.contains("glove") or low.contains("gauntlet"):
		return {"host_slot": "gloves", "mount_slots": ["glove.L", "glove.R"], "layer": 2}
	if low.contains("goggle") or low.contains("glasses") or low.contains("monocle") or low.contains("spectacles") or low.contains("eyepatch"):
		return {"host_slot": "face_accessory", "mount_slots": ["eyes"], "layer": 2}
	if low.contains("earring") or low.contains("_ear_"):
		return {"host_slot": "face_accessory", "mount_slots": ["ear.L"], "layer": 2}
	if low.contains("veil") or low.contains("mask") or low.contains("kerchief"):
		return {"host_slot": "face_accessory", "mount_slots": ["mask"], "layer": 2}
	if low.contains("_inner") or low.contains("under"):
		return {"host_slot": "upper_outfit", "mount_slots": ["under_top"], "layer": 1}
	if low.contains("vest") or low.contains("brigandine") or low.contains("pauldron") or low.contains("cuirass"):
		return {"host_slot": "upper_outfit", "mount_slots": ["armor_chest"], "layer": 3}
	return {"host_slot": "upper_outfit", "mount_slots": ["outer_top"], "layer": 2}


func _hash_safe_int(tag: String) -> int:
	var digest: PackedByteArray = tag.sha256_buffer()
	var acc: int = 0
	for i: int in range(7):
		acc = (acc << 8) | int(digest[i])
	return acc & MAX_SAFE_SEED_INT


func _hash_range_int(tag: String, lo: int, hi_inclusive: int) -> int:
	if hi_inclusive <= lo:
		return lo
	var span: int = (hi_inclusive - lo) + 1
	return lo + int(_hash_safe_int(tag) % span)


func _pick_weighted_dict(items: Array, weight_key: String, hash_tag: String) -> Dictionary:
	if items.is_empty():
		return {}
	var total: int = 0
	for it_raw: Variant in items:
		if it_raw is Dictionary:
			total += maxi(1, int((it_raw as Dictionary).get(weight_key, 1)))
	if total <= 0:
		return items[0] as Dictionary
	var roll: int = int(_hash_safe_int(hash_tag) % total)
	var acc: int = 0
	for it_raw: Variant in items:
		if not (it_raw is Dictionary):
			continue
		var d: Dictionary = it_raw as Dictionary
		acc += maxi(1, int(d.get(weight_key, 1)))
		if roll < acc:
			return d
	return items[items.size() - 1] as Dictionary


func _ensure_hex(raw: String, fallback: String) -> String:
	var s: String = raw.strip_edges().to_lower()
	if s.length() == 7 and s.begins_with("#"):
		return s
	return fallback.to_lower()


func _sanitize_slug(raw: String, fallback: String) -> String:
	var low: String = raw.strip_edges().to_lower()
	var out: String = ""
	for i: int in range(low.length()):
		var ch: String = low.substr(i, 1)
		var code: int = ch.unicode_at(0)
		var ok: bool = (
			(code >= 97 and code <= 122)
			or (code >= 48 and code <= 57)
			or ch == "_" or ch == "." or ch == ":" or ch == "-"
		)
		out += ch if ok else "_"
	while out.length() > 0:
		var c0: int = out.unicode_at(0)
		if (c0 >= 97 and c0 <= 122) or (c0 >= 48 and c0 <= 57):
			break
		out = out.substr(1)
	if out.length() < 2:
		return fallback
	return out.left(96)

// Design data kept separate from the live pack descriptors. Keys are species slugs,
// never positions in a pack. A suffix after / is the elemental affinity.
export const monsterGroups = {
  mammal: [
    'frosthorn_stag/frost shadow_strigibear/shadow thunder_mane_lion/volt obsidian_boar/earth mossback_bear/earth whitefur_snow_ape/frost ironscale_pangolin/earth redhorn_aurochs',
    'icecrown_mammoth/frost avalanche_sabertooth/frost sandstorm_hornwhale/wind darkmagnet_armorrhino/shadow',
    'frostbone_archmammoth/frost prismhorn_monocular/arcane embermane_flamelion/fire abyssjaw_lanternwhale/shadow jadeplate_pangolord/earth thunderhoof_violetstag/volt obsidian_magmaape/fire',
    'blind_echo_giantbat/shadow frostmarrow_ice_pangolin/frost cinder_twinhead_hound/fire',
    'ironmane_splitwood_boar mossback_maul_bear/earth twintail_gale_weasel/wind frostfang_tundra_wolf/frost rimeplate_boulder_armadillo/frost chillcrest_white_ape/frost',
    'magmashell_rollrock_beast/fire obsidian_bonecrush_hound/earth sulfur_twinhorn_bull/fire lodestone_rockplate_beast/earth thunderhoof_gallop_beast/volt crimsonmane_crag_lion/earth',
  ],
  drake: [
    'redscale_wyvern/fire goldhorn_sandwyrm/earth frostwing_icedrake/frost redsand_frilldrake/fire riptide_seawyrm/water blacksteel_taildrake/earth crystalcluster_blinddrake/arcane',
    'storm_azurewyvern/volt starfall_prismdrake/arcane darkriver_lure_wyrm/water redrock_ramhorn_drake/earth windblade_horned_drake/wind',
  ],
  reptile: [
    'cragback_lizard/earth magmacore_tortoise/fire sandstone_boa/earth jadescale_waterbeast/water coralback_seaturtle/water magmacrown_tyrant/fire venomfog_plumeserpent/poison blackmire_polyboa/poison',
    'magma_amethyst_lizard/fire ancient_stalactite_tortoise/earth venomthorn_crest_lizard/poison saltcrust_waterjet_beast/water coral_thornback_turtle/water goldscale_rattle_python/poison mudarmor_gator_tortoise/earth',
  ],
  avian: ['gale_crest_hawk/wind ashplume_firebird/fire silvercrest_galehawk/wind rimefeather_nightstrigid/frost snowpeak_hooktalon_vulture/frost ironplume_strike_eagle/wind'],
  fish: ['abyss_lantern_shark/shadow ironbeak_hammershark/water galewing_dunefish/wind thunder_magstorm_ray/volt voltfin_tiger_landshark/volt thermgale_wingsand_ray/wind'],
  crustacean: ['mire_king_crab/water rediron_moltencrab/fire biolume_spore_crab/arcane sawclaw_reef_giantcrab/water'],
  arachnid: ['thorn_sand_scorpion/poison silversilk_spider goldplate_scorpking/poison umbral_scythe_spider/shadow sanddive_sickle_scorpion/poison biolume_venomsilk_spider/poison'],
  insect: ['prism_beetle/arcane mist_scythe_mantis/wind gloomfungus_scythebug/poison quicksand_goldmantis/earth mirror_prism_beetle/arcane starhusk_refraction_mantis/arcane mistwood_mimic_mantis/wind crystalback_burrow_beetle/arcane'],
  amphibian: ['venomcrest_salamander/poison brimstone_twinsalamander/fire ashthroat_firejet_salamander/fire venomsac_bellow_toad/poison miasma_bonespike_newt/poison blind_hookclaw_olm/shadow'],
  construct: ['greywing_stonebeast/earth verdigris_ironeater_golem/earth'],
  spirit: ['gloomglow_medusa/arcane'],
};

// Slugs in C11's forge metadata differ from those in its ecology descriptors.
export const forgeAliases = {
  ironmane_woodsplitter_boar: 'ironmane_splitwood_boar',
  twintail_sicklewind_weasel: 'twintail_gale_weasel',
  icefang_tundra_wolf: 'frostfang_tundra_wolf',
  frostshell_boulder_armadillo: 'rimeplate_boulder_armadillo',
  lodestone_cragplate_beast: 'lodestone_rockplate_beast',
  sawclaw_reef_crab: 'sawclaw_reef_giantcrab',
  voltfin_tiger_shark: 'voltfin_tiger_landshark',
  coralspine_turtle: 'coral_thornback_turtle',
  sanddive_sickletail_scorpion: 'sanddive_sickle_scorpion',
  moltenshell_lavaroller: 'magmashell_rollrock_beast',
  ashflame_spitter_salamander: 'ashthroat_firejet_salamander',
  obsidian_bonecrusher_hound: 'obsidian_bonecrush_hound',
  crystalback_burrower_beetle: 'crystalback_burrow_beetle',
  thunderhoof_stormcharger: 'thunderhoof_gallop_beast',
  windblade_horned_wyvern: 'windblade_horned_drake',
  frostcrest_whitefur_ape: 'chillcrest_white_ape',
  saltcrust_spout_beast: 'saltcrust_waterjet_beast',
  hotwind_wing_sandray: 'thermgale_wingsand_ray',
  sulfursmoke_bighorn_ox: 'sulfur_twinhorn_bull',
  miasma_bonespike_salamander: 'miasma_bonespike_newt',
  glowsilk_venom_spider: 'biolume_venomsilk_spider',
  ironfeather_swoop_eagle: 'ironplume_strike_eagle',
};

// 30 beasts have no sculpted trophy. Use their real generic drops. Recipes
// requiring multiple monsters keep every materialMonsterSlugs source.
export const genericForgeInputs = {
  shadow_strigibear: 'pelt_thick_fur_roll',
  obsidian_boar: 'bone_femur_bundle',
  silversilk_spider: 'silk_spool_cocoon',
  whitefur_snow_ape: 'skull_beast_trophy',
  sandstone_boa: 'fang_curved_pair',
  jadescale_waterbeast: 'scale_single_plate',
  ironmane_splitwood_boar: 'bone_femur_bundle',
  venomthorn_crest_lizard: 'fang_curved_pair',
  venomsac_bellow_toad: 'gland_venom_vial',
  twintail_gale_weasel: 'core_faceted_gem',
  frostfang_tundra_wolf: 'bone_femur_bundle',
  lodestone_rockplate_beast: 'core_faceted_gem',
  snowpeak_hooktalon_vulture: 'feather_bundle_plume',
  voltfin_tiger_landshark: 'scale_single_plate',
  coral_thornback_turtle: 'scale_single_plate',
  sanddive_sickle_scorpion: 'stinger_venom_barb',
  goldscale_rattle_python: 'fang_curved_pair',
  magmashell_rollrock_beast: 'core_faceted_gem',
  obsidian_bonecrush_hound: 'bone_femur_bundle',
  blind_hookclaw_olm: 'core_faceted_gem',
  windblade_horned_drake: 'horn_ridged_single',
  chillcrest_white_ape: 'pelt_thick_fur_roll',
  saltcrust_waterjet_beast: 'scale_single_plate',
  thermgale_wingsand_ray: 'scale_single_plate',
  sulfur_twinhorn_bull: 'bone_femur_bundle',
  mudarmor_gator_tortoise: 'scale_single_plate',
  miasma_bonespike_newt: 'bone_femur_bundle',
  biolume_venomsilk_spider: 'silk_spool_cocoon',
  ironplume_strike_eagle: 'feather_bundle_plume',
  crimsonmane_crag_lion: 'pelt_thick_fur_roll',
};

// C9 explicitly describes forging uses but has no own gear. Reinforce matching
// gear with its parts, without replacing the pack's primary monster material.
export const reinforcements = {
  c11_mhg_coralspine_turtle_towershield: 'mirror_prism_beetle',
  c11_mhg_hooktalon_vulture_longbow: 'blind_echo_giantbat',
  c11_mhg_moltenshell_heavy_arbalest: 'magma_amethyst_lizard',
  c11_mhg_saltcrust_seahunter_waistguard: 'biolume_spore_crab',
  c11_mhg_whitefur_apehide_hunting_coat: 'frostmarrow_ice_pangolin',
  c6_mhg_wep_jadescale_waterbeast_katana: 'darkriver_lure_wyrm',
  c6_mhg_wep_obsidian_boar_warhammer: 'verdigris_ironeater_golem',
  c6_mhg_arm_strigibear_plume_cloak: 'umbral_scythe_spider',
  c11_mhg_voltfin_sharktooth_lance: 'thunder_magstorm_ray',
  c11_mhg_mudgator_carapace_greatcloak: 'ancient_stalactite_tortoise',
  c11_mhg_obsidian_houndfang_stilettos: 'cinder_twinhead_hound',
  c11_mhg_sicklewind_twintail_blades: 'starhusk_refraction_mantis',
};

// Secondary reagents. Omitted source means the primary hunt supplies both.
// Claws, elemental sacs and tallow are chance drops, unlike named trophies.
export const fittings = {
  c6_mhg_arm_prism_greaves: ['carapace_chitin_shard'],
  c6_mhg_wep_strigibear_talon_twinblades: ['claw_talon_curved'],
  c8_end_gear_starfall_prismdrake: ['core_apex_heartstone'],
  c6_mhg_wep_magmacore_staff: ['core_arcane_orb'],
  c6_mhg_arm_cragback_pauldrons: ['core_raw_shard'],
  c11_mhg_woodsplitter_tusk_greatsword: ['hide_rough_bundle', 'wolf'],
  c8_end_gear_embermane_flamelion: ['pelt_apex_mane_mantle'],
  c6_mhg_wep_greywing_stonebeast_greatsword: ['powder_elemental_pouch'],
  c8_end_gear_frostbone_archmammoth: ['sac_flame_frost_organ'],
  c11_mhg_glowsilk_spiderweb_mantilla: ['slime_gel_glob', 'slime'],
  c7_apex_gear_gloomfungus_scythebug: ['spore_cluster_glow', 'c2_mon_sporelight_walking_myconid_guard'],
  c11_mhg_crimsonmane_lionking_battlecoat: ['tallow_fat_jar'],
  c8_end_gear_blackmire_polyboa: ['tusk_ivory_heavy'],
  c11_mhg_windblade_wyvern_greatbow: ['wing_membrane_folded'],
};

// World registry species with a catalog monster counterpart inherit that
// monster's ecology instead of spawning a second, trophy-less species record.
export const commonGroups = [
  ['mammal', 1, 'wolf red_fox hare goat sheep hound cat giant_rat donkey pig'],
  ['mammal', 2, 'wild_boar deer mountain_goat horse cattle camel snow_leopard werewolf/shadow spirit_stag/arcane tempest_direwolf/volt'],
  ['avian', 1, 'chicken duck owl crow seagull sparrow goose'],
  ['avian', 2, 'hawk/wind harpy/wind griffin/wind'],
  ['fish', 1, 'brook_fish'],
  ['crustacean', 1, 'sand_crab river_crab'],
  ['amphibian', 1, 'frog'],
  ['reptile', 1, 'tortoise'],
  ['insect', 1, 'honeybee'],
  ['slime', 1, 'slime/arcane'],
  ['humanoid', 1, 'goblin skeleton kobold bandit zombie'],
  ['humanoid', 2, 'orc ogre troll ghoul antfolk boarfolk goatman vampire/shadow hobgoblin_captain'],
  ['reptile', 2, 'lizardfolk/water'],
  ['drake', 3, 'dragonkin/fire'],
  ['construct', 2, 'gargoyle/earth mimic/arcane'],
  ['construct', 3, 'slag_golem/fire'],
  ['plant', 2, 'man_eating_plant/poison treant/earth dryad/wind'],
  ['spirit', 1, 'ghost/shadow wind_sprite/wind'],
  ['elemental', 2, 'fire_elemental/fire ice_elemental/frost'],
];

// Exact entry IDs for live encounter variants outside the world registry.
export const encounterAliases = {
  frilldrake: 'redsand_frilldrake', drake: 'redsand_frilldrake', fox: 'red_fox',
  goblin_scavenger: 'goblin', lizardfolk_stalker: 'lizardfolk', dragonkin_warden: 'dragonkin',
  cfam_redsand_frilldrake: 'redsand_frilldrake', cfam_bear_mossback_wild: 'mossback_bear',
  cfam_wolf_grey_pack: 'wolf', cfam_goblin_camp_scavenger: 'goblin', cfam_goblin_elite_hierarchy: 'hobgoblin_captain',
  cfam_boar_bramble_wild: 'wild_boar', cfam_cat_mouser_domestic: 'cat', cfam_horse_saddle_domestic: 'horse',
  cfam_hound_domestic_companion: 'hound', cfam_skeleton_crypt_warden: 'skeleton', cfam_slime_mire_gel: 'slime',
  cfam_bat_echo_giant: 'giant_bat', cfam_spider_cave_weaver: 'cave_spider',
  cfam_kobold_tunnel_scout: 'kobold', cfam_kobold_warren_hierarchy: 'kobold',
  cfam_lizardfolk_marsh_hierarchy: 'lizardfolk', cfam_lizardfolk_marsh_stalker: 'lizardfolk',
  cfam_ogre_crag_brute: 'ogre', cfam_orc_camp_raider: 'orc', cfam_orc_warband_hierarchy: 'orc',
  cfam_zombie_crypt_shambler: 'zombie',
  c4_ca_mon_steam_slag_furnace_golem: 'slag_golem', c5_fau_pond_white_goose: 'goose',
  c4_eb_pet_emerald_glade_fawn: 'deer', c10_amb_plaza_white_doves: 'sparrow',
  c10_amb_eave_house_swallows: 'sparrow',
};

// Group, IDs and tier hints from wave28a_universal_creature_loot_35_manifest.
// Short Chinese labels remain usable even when the optional mesh is pending.
export const wave28a = {
  raw_culinary: {
    meat_raw_cut: 'low 鲜兽肉', meat_prime_marbled: 'mid 上等兽肉', meat_gourmet_roastcut: 'high_apex 极品兽肉',
    poultry_drumstick_raw: 'low 鲜禽腿', poultry_whole_bird_raw: 'mid_high 整禽',
    fish_fillet_raw: 'low 鲜鱼片', fish_prime_steak: 'mid_high 上等鱼排',
    crustacean_claw_meat: 'mid 蟹钳肉', shellfish_pearl_meat: 'mid_high 珍珠贝肉', egg_fresh_nest_cluster: 'low_mid 鲜蛋',
  },
  hide_pelt_scale: {
    hide_rough_bundle: 'low 粗兽皮', pelt_thick_fur_roll: 'mid 厚毛皮', pelt_apex_mane_mantle: 'high_apex 王兽鬃皮',
    scale_single_plate: 'any_tintable 坚鳞', carapace_chitin_shard: 'low_mid 甲壳碎片',
    wing_membrane_folded: 'mid_high 翼膜', silk_spool_cocoon: 'low_mid 丝茧',
  },
  hard_trophy: {
    bone_femur_bundle: 'low_mid 兽骨', skull_beast_trophy: 'high_apex 巨兽颅骨',
    fang_curved_pair: 'low_mid 弯牙', tusk_ivory_heavy: 'high_apex 重獠牙',
    claw_talon_curved: 'low_mid 钩爪', horn_ridged_single: 'any_tintable 棱角',
    feather_bundle_plume: 'any_tintable 翎羽', stinger_venom_barb: 'mid_high 毒刺',
  },
  alchemy_gland: {
    gland_venom_vial: 'mid 毒腺液', slime_gel_glob: 'low_mid 史莱姆凝胶', sac_flame_frost_organ: 'mid_high 元素囊',
    tallow_fat_jar: 'low 兽脂', spore_cluster_glow: 'mid 发光孢子',
  },
  elemental_core: {
    core_raw_shard: 'low 元素碎晶', core_faceted_gem: 'mid 元素晶石', core_arcane_orb: 'high 元素灵珠',
    core_apex_heartstone: 'apex 元素心核', powder_elemental_pouch: 'any_tintable 元素粉末',
  },
};

// [output, HP, inputs, suggested hunts]. All ten food drops have a use.
export const cooking = [
  ['c11_snk_waxsealed_smoked_jerky', 12, ['meat_raw_cut'], ['hare']],
  ['c6_feast_braised_meat_platter_bowl', 24, ['meat_prime_marbled'], ['mossback_bear']],
  ['c6_feast_black_pepper_thick_steak', 42, ['meat_gourmet_roastcut'], ['thunder_mane_lion']],
  ['c6_feast_crispy_roast_goose_leg', 14, ['poultry_drumstick_raw'], ['goose']],
  ['c6_feast_crispy_skin_whole_roast_chicken', 28, ['poultry_whole_bird_raw'], ['c8_rnch_white_plume_grey_goose']],
  ['c7_tav_herb_seared_fish_fillet', 14, ['fish_fillet_raw'], ['brook_fish']],
  ['c6_feast_smoked_salmon_platter', 28, ['fish_prime_steak'], ['c7_life_coldspring_taimen']],
  ['c6_feast_crab_roe_baked_rice_crock', 22, ['crustacean_claw_meat'], ['sand_crab']],
  ['c7_tav_cream_braised_clams', 20, ['shellfish_pearl_meat'], ['c7_life_greenshell_river_mussel']],
  ['c11_snk_griddle_oyster_omelet', 32, ['shellfish_pearl_meat', 'egg_fresh_nest_cluster'], ['c7_life_thickmeat_sea_scallop', 'chicken']],
];

// Standalone wildlife and monsters not represented in the world species table.
// Exact asset keys avoid fuzzy matches such as catfish being classified as cat.
export const wildlifeGroups = [
  ['avian', 1, 'c10_amb_cliff_grey_rockdove c10_amb_hollow_woodpecker c10_amb_reed_green_mallard c10_amb_ridge_tree_sparrows c10_amb_riverbend_white_goose c10_amb_shoal_white_egret c10_amb_snowfield_ptarmigan c10_amb_tundra_snowy_owl c10_amb_woodland_pheasant c2_fauna_reed_mallard_duck c3_eb_fauna_silver_crest_songbird c5_fau_wetland_grey_crane c8_rnch_red_comb_barred_hen'],
  ['avian', 2, 'c6_mnt_strider_featherbeast c8_rnch_white_plume_grey_goose c2_mon_petrifying_crest_cockatrice/poison'],
  ['avian', 3, 'c2_mon_crimson_miasma_carrion_roc/poison c6_mnt_stormfeather_hippogriff/volt'],
  ['mammal', 1, 'c10_amb_brook_little_beaver c10_amb_dune_fennec_fox c10_amb_gobi_longleg_jerboa c10_amb_meadow_hedgehog c10_amb_nightwood_longear_bat c10_amb_redtail_squirrel c10_amb_slope_little_marmot c10_amb_striped_leopard_cat c10_amb_thicket_grey_hare c10_amb_yellowbelly_weasel c2_fauna_pine_red_squirrel c2_fauna_thicket_hedgehog c5_fau_meadow_brown_hare c5_fau_riverbank_otter c5_fau_thicket_hedgehog c8_rnch_curved_horn_goat c8_rnch_homestead_sheepdog c8_rnch_short_ear_meadow_rabbit c8_rnch_thick_fleece_sheep'],
  ['mammal', 2, 'c10_amb_broadleaf_wild_boar c10_amb_forest_sika_deer c2_fauna_tundra_antler_elk c3_sk_fauna_steppe_wild_mustang c4_sk_fauna_bactrian_wool_camel c5_fau_forest_spotted_deer c6_mnt_antlered_stag_mount c6_mnt_highland_pack_yak c6_mnt_barded_warhorse c6_mnt_ironhorn_battle_ram c6_mnt_nightshade_panther/shadow c8_rnch_gentle_plow_draft_ox c8_rnch_hardy_grey_pack_mule c8_rnch_holstein_dairy_cow'],
  ['mammal', 3, 'c2_fauna_mountain_brown_bear c2_fauna_coastal_humpback_whale/water c2_fauna_frost_woolly_mammoth/frost'],
  ['mammal', 4, 'c2_mon_boss_cinder_crown_chimera_lord/fire c2_mon_boss_frostspine_ironclad_behemoth/frost'],
  ['fish', 1, 'c10_amb_stream_red_koi c7_life_blind_cave_whitefish c7_life_blueback_mackerel c7_life_blueback_river_eel c7_life_goldwhisker_river_carp c7_life_silverscale_minnow c7_life_yellowbelly_pond_loach'],
  ['fish', 2, 'c7_life_broadback_black_carp c7_life_coldspring_taimen c7_life_deeppool_snakehead c7_life_deepsea_flat_flounder c7_life_goldfin_sea_bream c7_life_largemouth_black_bass c7_life_longwhisker_catfish c7_life_silverbelly_sea_bass'],
  ['crustacean', 1, 'c10_amb_beach_sand_crabs c10_amb_redclaw_fiddler_crab c7_life_cavern_glass_shrimp c7_life_mottled_swimming_crab c7_life_redshell_sea_prawn c7_life_reedbed_grass_shrimp'],
  ['crustacean', 2, 'c6_mnt_crystal_shell_crab/arcane'],
  ['shellfish', 2, 'c7_life_greenshell_river_mussel c7_life_thickmeat_sea_scallop'],
  ['mollusk', 2, 'c7_life_glow_coldwater_squid'],
  ['amphibian', 1, 'c10_amb_lotus_pond_frogs'],
  ['amphibian', 2, 'c2_mon_magma_crucible_salamander/fire c4_mf_mon_lantern_spore_mire_toad/poison'],
  ['reptile', 1, 'c10_amb_redrock_sun_lizard c2_fauna_pelagic_reef_turtle c6_mnt_sand_runner_lizard c7_life_greenback_softshell_turtle'],
  ['insect', 1, 'c10_amb_blossom_butterflies c10_amb_nightwood_fireflies'],
  ['slime', 1, 'c6_mnt_amber_ooze_companion/arcane c6_mnt_verdant_gel_familiar/arcane c2_mon_stalactite_amber_gel_slime/arcane'],
  ['construct', 2, 'c2_mon_colonial_living_plate_armor/arcane c3_cw_mon_ruin_clockwork_survey_automaton/earth'],
  ['construct', 4, 'c2_mon_boss_sunken_belfry_bronze_colossus/water'],
  ['plant', 2, 'c2_mon_shrieking_abyss_mandrake/shadow c2_mon_sporelight_walking_myconid_guard/arcane'],
  ['drake', 3, 'c2_mon_aquifer_frostjaw_sea_serpent/frost c6_mnt_magma_saddle_drake/fire'],
  ['drake', 4, 'c2_mon_boss_karst_abyss_hydra_matriarch/poison'],
  ['humanoid', 3, 'c4_it_mon_rimehide_crag_wendigo_brute/frost'],
];

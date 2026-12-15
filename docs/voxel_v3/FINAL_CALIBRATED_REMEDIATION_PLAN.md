# V3.2 校准扫描清单

范围 当前 V3，LOD0 + LOD1。筛选 P0 / P1 / P2。
已测 2661 件，未升级跳过 0 件，有记录 1501 件。排入 868 件，共 17 波。

引擎或数据分流 150 件（只记 P2 路由，任何模式均不派体素返修）。建筑 shell 为运行时中、远档候选，lod1 为画廊数据。

每条记录只计一个最高严重度。涉及资产可跨级，按最高级归类的资产互斥。P2 单独成单已关闭，同件附带的 P2 仍供复核。

| 等级 | 记录 | 涉及资产 | 按最高级归类 |
|---|---:|---:|---:|
| P0_BLOCKER | 48 | 48 | 48 |
| P1_MUST_FIX | 1431 | 862 | 820 |
| P2_POLISH | 997 | 900 | 633 |

| 类别 | 已测 | 有记录 | P0 | P1 | P2 |
|---|---:|---:|---:|---:|
| flora_and_landforms | 399 | 274 | 6 | 132 | 267 |
| buildings_and_architecture | 398 | 359 | 38 | 826 | 153 |
| furnishings_and_interiors | 246 | 166 | 3 | 208 | 36 |
| small_props_culinary_relics | 740 | 355 | 0 | 36 | 369 |
| creatures_fauna_and_pets | 337 | 142 | 1 | 103 | 61 |
| vehicles_ships_and_mechanisms | 60 | 45 | 0 | 37 | 33 |
| weapons_tools_and_wardrobe | 481 | 160 | 0 | 89 | 78 |

## 检出项

- slope_foundation_gap × 301
- stamp_density_outlier × 278
- small_prop_vertex_budget_bloat × 232
- baked_interior_coupling × 227
- missing_shell_spec × 227
- hub_vertex_budget_bloat × 191
- replace_with_engine_system × 150
- missing_support_surface_meta × 132
- flora_vertex_budget_bloat × 112
- avatar_socket_transform_gap × 76
- baked_coaster_base_disk × 73
- equipment_vertex_budget_bloat × 71
- furniture_scale_or_socket_gap × 69
- stiff_two_fold_wing × 65
- creature_vertex_budget_bloat × 51
- flora_slope_root_gap × 48
- vehicle_grounding_or_wheel_gap × 28
- mechanical_detail_review × 27
- fake_silhouette_or_boxiness × 25
- furniture_vertex_budget_bloat × 24
- ellipsoid_sausage_segmentation × 21
- vehicle_vertex_budget_bloat × 16
- perforated_sheet_surface × 7
- creature_grounding_offset × 6
- creature_scale_mismatch × 5
- mirrored_exterior_repetition × 5
- scale_or_aspect_anomaly × 3
- flat_pancake_canopy × 2
- kinetic_clearance_clip × 2
- garment_clearance_gap × 1
- rug_orientation_mismatch × 1

## 优先复核

| 资产 | 最高级 | LOD0 / LOD1 顶点 | 问题 |
|---|---|---:|---|
| c1_civic_dawn_crown_twin_belfry_sanctuary | P0 | 396096 / 172004 | hub_vertex_budget_bloat、baked_interior_coupling、missing_shell_spec、slope_foundation_gap |
| c1_civic_morningstar_stepped_vault_auction_hall | P0 | 379568 / 153072 | hub_vertex_budget_bloat、baked_interior_coupling、missing_shell_spec、slope_foundation_gap |
| c9_cap_dc_sun_crown_chancery | P0 | 357036 / 156676 | hub_vertex_budget_bloat、baked_interior_coupling、missing_shell_spec、slope_foundation_gap |
| c9_fpt_octagonal_auction_hall | P0 | 342836 / 134416 | hub_vertex_budget_bloat、baked_interior_coupling、fake_silhouette_or_boxiness、missing_shell_spec、slope_foundation_gap |
| c1_rural_emeraldbough_apiary_curved_lodge | P0 | 391092 / 147852 | hub_vertex_budget_bloat、baked_interior_coupling、missing_shell_spec、slope_foundation_gap |
| c4_eb_prem_moonpetal_perfumery_boutique | P0 | 390692 / 186980 | hub_vertex_budget_bloat、baked_interior_coupling、missing_shell_spec |
| c7_homeb_drow_glowcap_waypavilion | P0 | 385312 / 111876 | hub_vertex_budget_bloat、slope_foundation_gap、stamp_density_outlier |
| c4_pi_bld_canoehouse_outrigger_boathall | P0 | 382692 / 176572 | hub_vertex_budget_bloat、baked_interior_coupling、missing_shell_spec |
| c1_flora_spring_blossom_cherry_tree | P0 | 382648 / 108344 | flora_vertex_budget_bloat、flora_slope_root_gap |
| c7_homeb_drow_silk_weaving_shed | P0 | 381656 / 111996 | hub_vertex_budget_bloat、perforated_sheet_surface、slope_foundation_gap |
| c9_dws_enc_abyss_echo_organ_chapel | P0 | 380948 / 170404 | hub_vertex_budget_bloat、baked_interior_coupling、missing_shell_spec |
| c1_sub_s2_glowworm_curtain_grotto | P0 | 380492 / 102424 | flora_vertex_budget_bloat、stamp_density_outlier |
| c4_cw_bld_grand_brass_orrery_rotunda | P0 | 374576 / 164652 | hub_vertex_budget_bloat、baked_interior_coupling、fake_silhouette_or_boxiness、missing_shell_spec |
| c4_gh_bld_maritime_prize_auction_rotunda | P0 | 339244 / 153236 | hub_vertex_budget_bloat、baked_interior_coupling、fake_silhouette_or_boxiness、missing_shell_spec |
| c9_cap_dc_knights_concord_keep | P1 | 267836 / 117012 | baked_interior_coupling、mirrored_exterior_repetition、missing_shell_spec、slope_foundation_gap、hub_vertex_budget_bloat |
| c9_cap_dc_belfry_tapestry_atelier | P1 | 210412 / 105400 | baked_interior_coupling、missing_shell_spec、slope_foundation_gap、mechanical_detail_review |
| c9_fpt_counterweight_winch_tower | P1 | 170920 / 63488 | slope_foundation_gap、mechanical_detail_review |
| c5_civ_carillon_astronomic_clocktower | P1 | 168512 / 63916 | fake_silhouette_or_boxiness、slope_foundation_gap、mechanical_detail_review |
| c9_cap_iv_brass_gear_clocktower | P1 | 152620 / 68548 | slope_foundation_gap、mechanical_detail_review |
| c9_fpt_bronze_tide_clock_arch | P1 | 68856 / 31000 | slope_foundation_gap、mechanical_detail_review |
| c9_blp_wheatsheaf_festive_hall | P1 | 327652 / 134864 | baked_interior_coupling、hub_vertex_budget_bloat、mirrored_exterior_repetition、missing_shell_spec、slope_foundation_gap |
| c6_homeland_dragon_basalt_dwelling | P1 | 248092 / 114876 | baked_interior_coupling、fake_silhouette_or_boxiness、hub_vertex_budget_bloat、mirrored_exterior_repetition、missing_shell_spec、slope_foundation_gap |
| c6_guild_adventurer_mess_hall | P1 | 243148 / 126124 | baked_interior_coupling、fake_silhouette_or_boxiness、hub_vertex_budget_bloat、mirrored_exterior_repetition、missing_shell_spec、slope_foundation_gap |
| c6_guild_bounty_board_hall | P1 | 231760 / 114304 | baked_interior_coupling、fake_silhouette_or_boxiness、mirrored_exterior_repetition、missing_shell_spec、slope_foundation_gap、hub_vertex_budget_bloat |

## 波次

### 第 1 波

- Carbon-01 pack_c1_buildings_civic_landmarks × 2，首件 c1_civic_dawn_crown_twin_belfry_sanctuary
- Carbon-02 pack_c9_grand_capital_core_plazas × 1，首件 c9_cap_dc_sun_crown_chancery
- Carbon-03 pack_c9_grand_freeport_landmarks × 1，首件 c9_fpt_octagonal_auction_hall
- Carbon-04 pack_c1_buildings_rural_massing × 1，首件 c1_rural_emeraldbough_apiary_curved_lodge
- Carbon-05 pack_c4_culture_emerald_bough_starlight_sanctum × 2，首件 c4_eb_prem_moonpetal_perfumery_boutique
- Carbon-06 pack_c7_homeland_micro_villages_b × 4，首件 c7_homeb_drow_glowcap_waypavilion
- Carbon-07 pack_c4_culture_pelagic_coral_sanctuary_regatta × 1，首件 c4_pi_bld_canoehouse_outrigger_boathall
- Carbon-08 pack_c1_flora_instanced_botany × 1，首件 c1_flora_spring_blossom_cherry_tree
- Carbon-09 pack_c9_deepwell_secret_floors_and_bosses × 3，首件 c9_dws_enc_abyss_echo_organ_chapel
- Carbon-10 pack_c1_subterranean_six_strata × 1，首件 c1_sub_s2_glowworm_curtain_grotto

### 第 2 波

- Carbon-01 pack_c1_premises_leasable_blueprints × 3，首件 c1_prem_astral_vellum_scriptorium_shop
- Carbon-02 pack_c4_culture_steppe_naadam_caravan_bazaar × 1，首件 c4_sk_bld_caravan_camel_wool_exchange
- Carbon-03 pack_c10_temperate_and_birch_forests × 4，首件 c10_bir_crimson_five_lobe_maple
- Carbon-04 pack_c4_culture_clockwork_grand_orrery_foundry × 1，首件 c4_cw_bld_grand_brass_orrery_rotunda
- Carbon-05 pack_c7_territory_town_building_kits × 2，首件 c7_town_guild_t3
- Carbon-06 pack_c3_culture_pelagic_eight_isles × 1，首件 c3_pi_bld_palm_thatch_pearl_diver_lodge
- Carbon-07 pack_c3_culture_marches_ironthorn × 1，首件 c3_it_bld_smoked_larch_pelt_storehouse
- Carbon-08 pack_c3_culture_kingdom_morningstar × 1，首件 c3_ms_bld_abbey_meadery_cloister
- Carbon-09 pack_c9_world_event_and_estate_blueprints × 3，首件 c9_blp_seaview_tavern_branch
- Carbon-10 pack_c8_interior_shops_and_guild_rooms × 3，首件 c8_shop_heavy_armor_fitting_hall

### 第 3 波

- Carbon-01 pack_c7_territory_town_building_kits × 2，首件 c7_town_tavern_t3
- Carbon-02 pack_c8_seasonal_festivals_and_fairs × 1，首件 c8_fest_winter_solstice_pavilion
- Carbon-03 pack_c3_culture_concord_emerald_bough × 1，首件 c3_eb_bld_canopy_herb_tea_house
- Carbon-04 pack_c6_homeland_spawns_villages × 1，首件 c6_homeland_orc_hide_yurt_lodge
- Carbon-05 pack_c4_culture_greyharbor_shipyard_admiralty × 1，首件 c4_gh_bld_maritime_prize_auction_rotunda
- Carbon-06 pack_c7_mh_apex_monsters_and_gear × 1，首件 c7_apex_frostwing_icedrake
- Carbon-07 pack_c3_culture_greyharbor_south × 1，首件 c3_gh_bld_shiprib_cantilever_sailor_inn
- Carbon-08 pack_c1_labyrinth_structures_enclaves × 1，首件 c1_lab_aquifer_crystal_survey_shelter
- Carbon-09 pack_c6_isekai_slow_life_homestead × 2，首件 c6_home_wisteria_grape_trellis
- Carbon-10 pack_c9_grand_freeport_landmarks × 12，首件 c9_fpt_provenance_vault_hall

### 第 4 波

- Carbon-01 pack_c9_grand_capital_core_plazas × 12，首件 c9_cap_iv_waterwheel_furnace_arch
- Carbon-02 pack_c1_buildings_civic_landmarks × 12，首件 c1_civic_copperanvil_blast_mint_armory
- Carbon-03 pack_c1_settlement_layouts_landmarks × 6，首件 c1_settle_landmark_twin_tower_barbican_gatehouse
- Carbon-04 pack_c9_grand_freeport_landmarks × 11，首件 c9_fpt_harbor_beacon_lighthouse
- Carbon-05 pack_c10_temperate_and_birch_forests × 5，首件 c10_bir_golden_autumn_sugar_maple
- Carbon-06 pack_c4_culture_copperanvil_deepforge_railworks × 5，首件 c4_ca_bld_blast_furnace_trip_hammer_foundry
- Carbon-07 pack_c10_desert_oasis_and_volcanic_landforms × 8，首件 c10_dsv_twisted_golden_poplar
- Carbon-08 pack_c8_interior_shops_and_guild_rooms × 9，首件 c8_shop_hunter_taxidermy_lodge
- Carbon-09 pack_c3_culture_steppe_nomad_khanate × 5，首件 c3_sk_bld_golden_horn_council_pavilion
- Carbon-10 pack_c9_world_event_and_estate_blueprints × 12，首件 c9_blp_wheatsheaf_festive_hall

### 第 5 波

- Carbon-01 pack_c1_buildings_civic_landmarks × 6，首件 c1_civic_brocade_silk_couture_atelier
- Carbon-02 pack_c9_grand_capital_core_plazas × 11，首件 c9_cap_iv_brass_gear_clocktower
- Carbon-03 pack_c11_deepwell_traps_puzzles_and_camps × 8，首件 c11_trp_biolume_spore_safe_lodge
- Carbon-04 pack_c1_labyrinth_structures_enclaves × 11，首件 c1_lab_golden_country_hearth_farmhouse
- Carbon-05 pack_c10_alpine_snow_and_highland_flora × 12，首件 c10_alp_rime_silver_spruce
- Carbon-06 pack_c6_guild_and_frontier_halls × 12，首件 c6_guild_mercenary_drill_hall
- Carbon-07 pack_c8_random_biome_landmarks × 2，首件 c8_lnd_lightning_hollow_camphor
- Carbon-08 pack_c3_culture_marches_ironthorn × 5，首件 c3_it_bld_crenellated_signal_watchhouse
- Carbon-09 pack_c1_subterranean_six_strata × 5，首件 c1_sub_s6_obsidian_vent_arch_rift
- Carbon-10 pack_c3_culture_pelagic_eight_isles × 6，首件 c3_pi_bld_obsidian_coral_navigator_shrine

### 第 6 波

- Carbon-01 pack_c8_living_town_streets_and_squares × 12，首件 c8_str_locust_shade_court
- Carbon-02 pack_c7_territory_town_building_kits × 12，首件 c7_town_granary_t3
- Carbon-03 pack_c1_premises_leasable_blueprints × 12，首件 c1_prem_canal_hearth_two_story_tavern
- Carbon-04 pack_c7_homeland_micro_villages_b × 12，首件 c7_homeb_duergar_blackstone_kiln
- Carbon-05 pack_c4_culture_astral_order_scriptorium_sanctuary × 6，首件 c4_as_bld_celestial_sundial_scriptorium
- Carbon-06 pack_c3_culture_concord_emerald_bough × 7，首件 c3_eb_bld_heartwood_moonwell_pavilion
- Carbon-07 pack_c9_deepwell_secret_floors_and_bosses × 12，首件 c9_dws_enc_blind_smith_forgehut
- Carbon-08 pack_c1_buildings_rural_massing × 12，首件 c1_rural_crossroad_jettied_waystation_inn
- Carbon-09 pack_c3_culture_kingdom_morningstar × 5，首件 c3_ms_bld_griffin_chancery_manor
- Carbon-10 pack_c9_world_event_and_estate_blueprints × 11，首件 c9_blp_baycliff_belvedere_villa

### 第 7 波

- Carbon-01 pack_c10_farmlands_pastures_and_fences × 5，首件 c10_frm_golden_wheat_plot
- Carbon-02 pack_c4_culture_emerald_bough_starlight_sanctum × 4，首件 c4_eb_bld_silverloom_brocade_atelier
- Carbon-03 pack_c4_culture_pelagic_coral_sanctuary_regatta × 5，首件 c4_pi_bld_basalt_tidal_pearl_workshop
- Carbon-04 pack_c3_culture_clockwork_relic_expedition × 6，首件 c3_cw_bld_skylight_truss_drafting_hall
- Carbon-05 pack_c4_culture_morningstar_harvest_tourney × 5，首件 c4_ms_bld_royal_jousting_grandstand_pavilion
- Carbon-06 pack_c1_flora_instanced_botany × 9，首件 c1_flora_summer_canopy_white_oak
- Carbon-07 pack_c6_homeland_spawns_villages × 7，首件 c6_homeland_harbor_shipwood_cot
- Carbon-08 pack_c9_rare_encounter_clue_sites × 3，首件 c9_clu_century_fragrant_orchard
- Carbon-09 pack_c3_culture_commonwealth_copperanvil × 6，首件 c3_ca_bld_stepped_gable_assay_guildhall
- Carbon-10 pack_c6_labyrinth_floors_and_ff_crystals × 6，首件 c6_lab_safehouse_ward_stele

### 第 8 波

- Carbon-01 pack_c10_farmlands_pastures_and_fences × 3，首件 c10_frm_tool_thatch_shed
- Carbon-02 pack_c6_homeland_spawns_villages × 12，首件 c6_homeland_elf_root_teapost
- Carbon-03 pack_c11_artisan_workshops_and_machines × 12，首件 c11_mch_fruitwood_cured_smokehouse
- Carbon-04 pack_c2_monsters_isekai_ecology × 6，首件 c2_mon_boss_frostspine_ironclad_behemoth
- Carbon-05 pack_c3_culture_astral_monastic_order × 6，首件 c3_as_bld_starfall_vellum_cloister_library
- Carbon-06 pack_c3_culture_mistfen_apothecary_coven × 5，首件 c3_mf_bld_stilted_bamboo_apothecary_hall
- Carbon-07 pack_c4_culture_steppe_naadam_caravan_bazaar × 5，首件 c4_sk_prem_feltweaver_saddle_yurt_shop
- Carbon-08 pack_c7_territory_town_building_kits × 12，首件 c7_town_housing_rowhouse_t2
- Carbon-09 pack_c9_rare_crops_orchards_and_crafts × 3，首件 c9_har_snowline_rockcandy_apple
- Carbon-10 pack_c1_flora_instanced_botany × 8，首件 c5_flr_winter_rime_snow_spruce

### 第 9 波

- Carbon-01 pack_c1_premises_leasable_blueprints × 3，首件 c5_prem_emerald_retort_alchemy_apothecarion
- Carbon-02 pack_c10_underdark_fungi_and_crystals × 5，首件 c10_udk_fungi_twin_violet_cap_tree
- Carbon-03 pack_c4_culture_clockwork_grand_orrery_foundry × 4，首件 c4_cw_prem_chronometer_lens_tinker_shop
- Carbon-04 pack_c7_seasonal_crops_orchards_fish × 5，首件 c7_life_crisp_red_apple_tree
- Carbon-05 pack_c4_culture_greyharbor_shipyard_admiralty × 4，首件 c4_gh_bld_drydock_gantry_ropewalk_shed
- Carbon-06 pack_c6_isekai_slow_life_homestead × 12，首件 c6_home_red_apple_tree
- Carbon-07 pack_c7_mh_apex_monsters_and_gear × 3，首件 c7_apex_icecrown_mammoth
- Carbon-08 pack_c1_buildings_rural_massing × 7，首件 c5_rur_lakeside_angler_net_boathouse
- Carbon-09 pack_c2_fauna_natural_wildlife × 4，首件 c2_fauna_coastal_humpback_whale
- Carbon-10 pack_c1_biomes_surface_wonders × 5，首件 c1_biome_clockwork_ruststone_aqueduct_gorge

### 第 10 波

- Carbon-01 pack_c7_mh_apex_monsters_and_gear × 12，首件 c7_apex_blacksteel_taildrake
- Carbon-02 pack_c7_seasonal_crops_orchards_fish × 7，首件 c7_life_early_sweet_cherry_tree
- Carbon-03 pack_c10_desert_oasis_and_volcanic_landforms × 11，首件 c10_dsv_redrock_slot_skyline
- Carbon-04 pack_c6_guild_and_frontier_halls × 4，首件 c6_guild_river_wharf_depot
- Carbon-05 pack_c8_seasonal_festivals_and_fairs × 9，首件 c8_fest_winter_hot_porridge_shed
- Carbon-06 pack_c4_culture_mistfen_spore_alchemists_market × 6，首件 c4_mf_prem_alembic_elixir_apothecarion
- Carbon-07 pack_c7_territory_town_building_kits × 1，首件 c7_town_quarry_t1
- Carbon-08 pack_c10_ancient_ruins_and_shrines × 10，首件 c10_run_castle_turret_ruin
- Carbon-09 pack_c10_coastal_saltmarsh_and_reefs × 1，首件 c10_cst_windbent_coastal_palm
- Carbon-10 pack_c11_mh_ecosystem_mid_tier_beasts × 6，首件 c11_mhb_mon_windblade_horned_drake

### 第 11 波

- Carbon-01 pack_c3_culture_greyharbor_south × 3，首件 c3_gh_vessel_spice_clipper_schooner
- Carbon-02 pack_c7_deepwell_biomes_and_living_npcs × 6，首件 c7_dw_camp_cliff_lee_shelter
- Carbon-03 pack_c6_isekai_slow_life_homestead × 8，首件 c6_home_net_drying_rack
- Carbon-04 pack_c11_carriages_ships_and_airships × 6，首件 c11_veh_oceangoing_threemast_galleon
- Carbon-05 pack_c7_homeland_micro_villages_b × 8，首件 c7_homeb_catfolk_treetop_lookout_lodge
- Carbon-06 pack_c8_mh_subspecies_and_endgame_gear × 4，首件 c8_end_storm_azurewyvern
- Carbon-07 pack_c1_furnishings_interior_fixtures × 11，首件 c1_furn_morningstar_canopy_four_poster_bed
- Carbon-08 pack_c10_temperate_and_birch_forests × 12，首件 c10_bir_purple_elderberry_thicket
- Carbon-09 pack_c11_mh_ecosystem_mid_tier_beasts × 2，首件 c11_mhb_mon_redrock_ramhorn_drake
- Carbon-10 pack_c8_warfront_and_calamity_setpieces × 10，首件 c8_war_alarm_bronze_belfry

### 第 12 波

- Carbon-01 pack_c9_hub_social_exhibits_and_life × 6，首件 c9_exh_parasol_cafe_table_set
- Carbon-02 pack_c2_maritime_vessels_islands × 6，首件 c2_sea_vessel_morningstar_royal_square_brig
- Carbon-03 pack_c8_deepwell_boss_arenas_and_relics × 5，首件 c8_dwb_mech_centennial_throne_dais
- Carbon-04 pack_c1_furnishings_interior_fixtures × 9，首件 c5_furn_carved_four_poster_draped_bed
- Carbon-05 pack_c4_culture_ironthorn_frostpass_garrison × 5，首件 c4_it_bld_timber_hotspring_bath_barracks
- Carbon-06 pack_c6_random_encounters_and_copy_audit × 1，首件 c6_enc_broken_axle_wagon
- Carbon-07 pack_c6_wow_mounts_caravans_companions × 2，首件 c6_mnt_magma_saddle_drake
- Carbon-08 pack_c11_carriages_ships_and_airships × 8，首件 c11_veh_inland_flatbottom_grainbarge
- Carbon-09 pack_c6_mh_monster_ecology_parts × 5，首件 c6_mhe_redscale_wyvern
- Carbon-10 pack_c10_alpine_snow_and_highland_flora × 2，首件 c10_alp_icicle_draped_pillar

### 第 13 波

- Carbon-01 pack_c8_interior_shops_and_guild_rooms × 12，首件 c8_shop_furn_silk_bolt_rack
- Carbon-02 pack_c11_artisan_workshops_and_machines × 12，首件 c11_mch_four_vat_stepped_dyeworks
- Carbon-03 pack_c8_mh_subspecies_and_endgame_gear × 12，首件 c8_end_starfall_prismdrake
- Carbon-04 pack_c2_wardrobe_fashion_dyes × 1，首件 c2_ward_cloak_greyharbor_storm_oilskin_cape
- Carbon-05 pack_c11_17race_civilian_wardrobe_a × 2，首件 c11_wda_dwf_highland_wool_cloak
- Carbon-06 pack_c11_mh_mid_tier_forged_arsenal × 2，首件 c11_mhg_glowsilk_spiderweb_mantilla
- Carbon-07 pack_c11_17race_civilian_wardrobe_b × 1，首件 c11_wdb_dragonborn_scaleweave_robe
- Carbon-08 pack_c6_wow_mounts_caravans_companions × 2，首件 c6_mnt_strider_featherbeast
- Carbon-09 pack_c9_world_event_and_estate_blueprints × 2，首件 c9_blp_peace_arbor_memorial_arch
- Carbon-10 pack_c8_random_biome_landmarks × 4，首件 c8_lnd_deadtree_crow_roost

### 第 14 波

- Carbon-01 pack_c11_17race_civilian_wardrobe_a × 2，首件 c11_wda_hum_coachman_oilskin_cape
- Carbon-02 pack_c11_music_arts_and_collectibles × 3，首件 c11_col_brass_celestial_armillary
- Carbon-03 pack_c10_urban_streets_lanterns_and_clutter × 5，首件 c10_urb_bamboo_shade_canopy
- Carbon-04 pack_c6_labyrinth_floors_and_ff_crystals × 1，首件 c6_lab_magma_ironbridge_stratum
- Carbon-05 pack_c8_warfront_and_calamity_setpieces × 2，首件 c8_war_leyline_stabilizer_anchor
- Carbon-06 pack_c10_roads_bridges_and_waystations × 1，首件 c10_rdw_peddler_awning_pack_stall
- Carbon-07 pack_c8_living_town_streets_and_squares × 6，首件 c8_str_pottery_wicker_stall
- Carbon-08 pack_c8_deepwell_boss_arenas_and_relics × 1，首件 c8_dwb_mech_quake_rockfall_pillar
- Carbon-09 pack_c7_deepwell_biomes_and_living_npcs × 1，首件 c7_dw_maglev_shattered_crag_vale
- Carbon-10 pack_c10_coastal_saltmarsh_and_reefs × 1，首件 c10_cst_bamboo_crabpot_stack

### 第 15 波

- Carbon-01 pack_c10_urban_streets_lanterns_and_clutter × 11，首件 c10_urb_windlass_street_well
- Carbon-02 pack_c8_artisan_crafts_music_and_alchemy × 8，首件 c8_art_oxhide_double_headed_drum
- Carbon-03 pack_c9_hub_social_exhibits_and_life × 11，首件 c9_exh_draped_cloak_mannequin
- Carbon-04 pack_c11_deepwell_traps_puzzles_and_camps × 2，首件 c11_trp_dual_level_sluice_lock
- Carbon-05 pack_c10_underdark_fungi_and_crystals × 3，首件 c10_udk_cryst_magnetite_dark_spire
- Carbon-06 pack_c7_territory_town_building_kits × 1，首件 c7_town_defense_stonewall_t2
- Carbon-07 pack_c9_rare_color_morph_companions × 2，首件 c9_pet_redplume_swift_strider
- Carbon-08 pack_c8_ranch_livestock_pets_and_coops × 4，首件 c8_rnch_multi_box_cedar_apiary
- Carbon-09 pack_c6_homeland_spawns_villages × 1，首件 c6_homeland_orc_pelt_bazaar_stall
- Carbon-10 pack_c9_deepwell_secret_floors_and_bosses × 2，首件 c9_dws_mon_blind_echo_giantbat

### 第 16 波

- Carbon-01 pack_c10_temperate_and_birch_forests × 3，首件 c10_bir_mottled_saxifrage_rosette
- Carbon-02 pack_c8_ranch_livestock_pets_and_coops × 4，首件 c8_rnch_nocturnal_glider_squirrel
- Carbon-03 pack_c11_artisan_workshops_and_machines × 1，首件 c11_mch_gem_cutting_water_bench
- Carbon-04 pack_c11_music_arts_and_collectibles × 12，首件 c11_col_dwarf_brass_basshorn
- Carbon-05 pack_c10_ambient_wildlife_and_critters × 8，首件 c10_amb_slope_little_marmot
- Carbon-06 pack_c9_rare_color_morph_companions × 4，首件 c9_pet_crystalwing_rock_gecko
- Carbon-07 pack_c2_pets_companions × 4，首件 c5_pet_perch_crested_parakeet
- Carbon-08 pack_c7_seasonal_crops_orchards_fish × 7，首件 c7_life_goldwhisker_river_carp
- Carbon-09 pack_c2_fauna_natural_wildlife × 4，首件 c2_fauna_speckled_farm_hen
- Carbon-10 pack_c7_mh_apex_monsters_and_gear × 1，首件 c7_apex_gear_brimstone_twinsalamander

### 第 17 波

- Carbon-01 pack_c11_artisan_workshops_and_machines × 3，首件 c11_mch_pottery_kick_throw_wheel
- Carbon-02 pack_c10_ambient_wildlife_and_critters × 8，首件 c10_amb_tundra_snowy_owl
- Carbon-03 pack_c8_mh_subspecies_and_endgame_gear × 1，首件 c8_end_gear_thunderhoof_violetstag

## 交接

以上是扫描器的基础分组，唯一执行顺序见 [Session 2 总派工](SESSION2_FINAL_POLISH_DISPATCH.md)。禁止把两份波次叠加执行。

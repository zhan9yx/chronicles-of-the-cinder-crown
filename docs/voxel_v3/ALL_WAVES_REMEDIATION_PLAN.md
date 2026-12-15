# V3.1 返修派工单

范围 当前 V3，LOD0 + LOD1。筛选 P0 / P1 / P2。
已测 2661 件，未升级跳过 0 件，有记录 2542 件。排入 1896 件，共 31 波。

每条记录只计一个最高严重度。涉及资产可跨级，按最高级归类的资产互斥。P2 单独成单已关闭，同件附带的 P2 仍供复核。

| 等级 | 记录 | 涉及资产 | 按最高级归类 |
|---|---:|---:|---:|
| P0_BLOCKER | 608 | 608 | 608 |
| P1_MUST_FIX | 2220 | 1499 | 1288 |
| P2_POLISH | 1196 | 1120 | 646 |

| 类别 | 已测 | 有记录 | P0 | P1 | P2 |
|---|---:|---:|---:|---:|
| flora_and_landforms | 399 | 392 | 95 | 189 | 315 |
| buildings_and_architecture | 398 | 397 | 173 | 950 | 85 |
| furnishings_and_interiors | 246 | 240 | 18 | 308 | 131 |
| small_props_culinary_relics | 740 | 738 | 234 | 378 | 238 |
| creatures_fauna_and_pets | 337 | 241 | 1 | 52 | 197 |
| vehicles_ships_and_mechanisms | 60 | 54 | 7 | 51 | 39 |
| weapons_tools_and_wardrobe | 481 | 480 | 80 | 292 | 191 |

## 检出项

- small_prop_vertex_budget_bloat × 738
- equipment_vertex_budget_bloat × 471
- flora_vertex_budget_bloat × 392
- hub_vertex_budget_bloat × 386
- stamp_density_outlier × 328
- slope_foundation_gap × 306
- creature_vertex_budget_bloat × 241
- furniture_vertex_budget_bloat × 237
- baked_interior_coupling × 227
- missing_shell_spec × 227
- missing_support_surface_meta × 132
- avatar_socket_transform_gap × 76
- furniture_scale_or_socket_gap × 69
- flora_slope_root_gap × 50
- vehicle_vertex_budget_bloat × 45
- vehicle_grounding_or_wheel_gap × 28
- mechanical_detail_review × 27
- fake_silhouette_or_boxiness × 25
- creature_grounding_offset × 9
- mirrored_exterior_repetition × 5
- scale_or_aspect_anomaly × 3
- garment_clearance_gap × 1
- rug_orientation_mismatch × 1

## 优先复核

| 资产 | 最高级 | LOD0 / LOD1 顶点 | 问题 |
|---|---|---:|---|
| c1_civic_dawn_crown_twin_belfry_sanctuary | P0 | 396096 / 172004 | hub_vertex_budget_bloat、baked_interior_coupling、missing_shell_spec、slope_foundation_gap |
| c1_civic_morningstar_stepped_vault_auction_hall | P0 | 379568 / 153072 | hub_vertex_budget_bloat、baked_interior_coupling、missing_shell_spec、slope_foundation_gap |
| c9_cap_dc_sun_crown_chancery | P0 | 357036 / 156676 | hub_vertex_budget_bloat、baked_interior_coupling、missing_shell_spec、slope_foundation_gap |
| c9_fpt_octagonal_auction_hall | P0 | 342836 / 134416 | hub_vertex_budget_bloat、baked_interior_coupling、fake_silhouette_or_boxiness、missing_shell_spec、slope_foundation_gap |
| c9_fpt_provenance_vault_hall | P0 | 332972 / 138268 | hub_vertex_budget_bloat、baked_interior_coupling、missing_shell_spec、slope_foundation_gap |
| c9_cap_iv_waterwheel_furnace_arch | P0 | 326640 / 93148 | hub_vertex_budget_bloat、slope_foundation_gap |
| c9_fpt_seafront_grand_tavern | P0 | 303760 / 127488 | hub_vertex_budget_bloat、baked_interior_coupling、missing_shell_spec、slope_foundation_gap |
| c1_settle_planner_concentric_royal_capital | P0 | 237840 / 88844 | hub_vertex_budget_bloat、slope_foundation_gap |
| c1_settle_planner_pastoral_hamlet | P0 | 127372 / 55560 | hub_vertex_budget_bloat、slope_foundation_gap |
| c1_settle_planner_coastal_harbor_port | P0 | 96908 / 44176 | hub_vertex_budget_bloat、slope_foundation_gap |
| c1_rural_emeraldbough_apiary_curved_lodge | P0 | 391092 / 147852 | hub_vertex_budget_bloat、baked_interior_coupling、missing_shell_spec、slope_foundation_gap |
| c4_eb_prem_moonpetal_perfumery_boutique | P0 | 390692 / 186980 | hub_vertex_budget_bloat、baked_interior_coupling、missing_shell_spec |
| c4_cw_bld_grand_brass_orrery_rotunda | P0 | 374576 / 164652 | hub_vertex_budget_bloat、baked_interior_coupling、fake_silhouette_or_boxiness、missing_shell_spec |
| c4_gh_bld_maritime_prize_auction_rotunda | P0 | 339244 / 153236 | hub_vertex_budget_bloat、baked_interior_coupling、fake_silhouette_or_boxiness、missing_shell_spec |
| c9_blp_wheatsheaf_festive_hall | P0 | 327652 / 134864 | hub_vertex_budget_bloat、baked_interior_coupling、mirrored_exterior_repetition、missing_shell_spec、slope_foundation_gap |
| c6_homeland_dragon_basalt_dwelling | P0 | 248092 / 114876 | hub_vertex_budget_bloat、baked_interior_coupling、fake_silhouette_or_boxiness、mirrored_exterior_repetition、missing_shell_spec、slope_foundation_gap |
| c6_guild_adventurer_mess_hall | P0 | 243148 / 126124 | hub_vertex_budget_bloat、baked_interior_coupling、fake_silhouette_or_boxiness、mirrored_exterior_repetition、missing_shell_spec、slope_foundation_gap |
| c9_cap_dc_knights_concord_keep | P1 | 267836 / 117012 | baked_interior_coupling、hub_vertex_budget_bloat、mirrored_exterior_repetition、missing_shell_spec、slope_foundation_gap |
| c9_cap_dc_belfry_tapestry_atelier | P1 | 210412 / 105400 | baked_interior_coupling、hub_vertex_budget_bloat、missing_shell_spec、slope_foundation_gap、mechanical_detail_review |
| c9_fpt_counterweight_winch_tower | P1 | 170920 / 63488 | slope_foundation_gap、hub_vertex_budget_bloat、mechanical_detail_review |
| c5_civ_carillon_astronomic_clocktower | P1 | 168512 / 63916 | fake_silhouette_or_boxiness、slope_foundation_gap、hub_vertex_budget_bloat、mechanical_detail_review |
| c9_cap_iv_brass_gear_clocktower | P1 | 152620 / 68548 | slope_foundation_gap、hub_vertex_budget_bloat、mechanical_detail_review |
| c9_fpt_bronze_tide_clock_arch | P1 | 68856 / 31000 | slope_foundation_gap、mechanical_detail_review |
| c6_guild_bounty_board_hall | P1 | 231760 / 114304 | baked_interior_coupling、fake_silhouette_or_boxiness、hub_vertex_budget_bloat、mirrored_exterior_repetition、missing_shell_spec、slope_foundation_gap |

## 波次

### 第 1 波

- Carbon-01 pack_c1_buildings_civic_landmarks × 2，首件 c1_civic_dawn_crown_twin_belfry_sanctuary
- Carbon-02 pack_c9_grand_capital_core_plazas × 2，首件 c9_cap_dc_sun_crown_chancery
- Carbon-03 pack_c9_grand_freeport_landmarks × 3，首件 c9_fpt_octagonal_auction_hall
- Carbon-04 pack_c1_settlement_layouts_landmarks × 8，首件 c1_settle_planner_concentric_royal_capital
- Carbon-05 pack_c1_buildings_rural_massing × 6，首件 c1_rural_emeraldbough_apiary_curved_lodge
- Carbon-06 pack_c4_culture_emerald_bough_starlight_sanctum × 3，首件 c4_eb_prem_moonpetal_perfumery_boutique
- Carbon-07 pack_c7_homeland_micro_villages_b × 12，首件 c7_homeb_drow_glowcap_waypavilion
- Carbon-08 pack_c1_weather_curtains_volumetric × 12，首件 c1_weather_autumn_maple_gust
- Carbon-09 pack_c4_culture_pelagic_coral_sanctuary_regatta × 4，首件 c4_pi_bld_canoehouse_outrigger_boathall
- Carbon-10 pack_c1_flora_instanced_botany × 4，首件 c1_flora_spring_blossom_cherry_tree

### 第 2 波

- Carbon-01 pack_c9_deepwell_secret_floors_and_bosses × 10，首件 c9_dws_enc_abyss_echo_organ_chapel
- Carbon-02 pack_c1_subterranean_six_strata × 9，首件 c1_sub_s2_glowworm_curtain_grotto
- Carbon-03 pack_c1_premises_leasable_blueprints × 12，首件 c1_prem_astral_vellum_scriptorium_shop
- Carbon-04 pack_c4_culture_steppe_naadam_caravan_bazaar × 1，首件 c4_sk_bld_caravan_camel_wool_exchange
- Carbon-05 pack_c10_temperate_and_birch_forests × 12，首件 c10_bir_crimson_five_lobe_maple
- Carbon-06 pack_c4_culture_clockwork_grand_orrery_foundry × 3，首件 c4_cw_bld_grand_brass_orrery_rotunda
- Carbon-07 pack_c7_territory_town_building_kits × 9，首件 c7_town_guild_t3
- Carbon-08 pack_c3_culture_pelagic_eight_isles × 3，首件 c3_pi_bld_palm_thatch_pearl_diver_lodge
- Carbon-09 pack_c3_culture_marches_ironthorn × 2，首件 c3_it_bld_smoked_larch_pelt_storehouse
- Carbon-10 pack_c3_culture_kingdom_morningstar × 2，首件 c3_ms_bld_abbey_meadery_cloister

### 第 3 波

- Carbon-01 pack_c7_territory_town_building_kits × 12，首件 c7_town_tavern_t3
- Carbon-02 pack_c9_world_event_and_estate_blueprints × 10，首件 c9_blp_seaview_tavern_branch
- Carbon-03 pack_c8_interior_shops_and_guild_rooms × 8，首件 c8_shop_heavy_armor_fitting_hall
- Carbon-04 pack_c8_seasonal_festivals_and_fairs × 10，首件 c8_fest_winter_solstice_pavilion
- Carbon-05 pack_c3_culture_concord_emerald_bough × 4，首件 c3_eb_bld_canopy_herb_tea_house
- Carbon-06 pack_c6_homeland_spawns_villages × 5，首件 c6_homeland_orc_hide_yurt_lodge
- Carbon-07 pack_c4_culture_greyharbor_shipyard_admiralty × 4，首件 c4_gh_bld_maritime_prize_auction_rotunda
- Carbon-08 pack_c4_culture_copperanvil_deepforge_railworks × 2，首件 c4_ca_bld_blast_furnace_trip_hammer_foundry
- Carbon-09 pack_c10_desert_oasis_and_volcanic_landforms × 9，首件 c10_dsv_twisted_golden_poplar
- Carbon-10 pack_c7_mh_apex_monsters_and_gear × 2，首件 c7_apex_frostwing_icedrake

### 第 4 波

- Carbon-01 pack_c3_culture_steppe_nomad_khanate × 3，首件 c3_sk_bld_golden_horn_council_pavilion
- Carbon-02 pack_c9_world_event_and_estate_blueprints × 4，首件 c9_blp_wheatsheaf_festive_hall
- Carbon-03 pack_c11_deepwell_traps_puzzles_and_camps × 12，首件 c11_trp_biolume_spore_safe_lodge
- Carbon-04 pack_c1_labyrinth_structures_enclaves × 6，首件 c1_lab_golden_country_hearth_farmhouse
- Carbon-05 pack_c10_alpine_snow_and_highland_flora × 12，首件 c10_alp_rime_silver_spruce
- Carbon-06 pack_c6_guild_and_frontier_halls × 9，首件 c6_guild_mercenary_drill_hall
- Carbon-07 pack_c8_random_biome_landmarks × 7，首件 c8_lnd_lightning_hollow_camphor
- Carbon-08 pack_c8_living_town_streets_and_squares × 11，首件 c8_str_locust_shade_court
- Carbon-09 pack_c4_culture_astral_order_scriptorium_sanctuary × 1，首件 c4_as_bld_celestial_sundial_scriptorium
- Carbon-10 pack_c10_farmlands_pastures_and_fences × 10，首件 c10_frm_golden_wheat_plot

### 第 5 波

- Carbon-01 pack_c3_culture_clockwork_relic_expedition × 3，首件 c3_cw_bld_skylight_truss_drafting_hall
- Carbon-02 pack_c1_weather_curtains_volumetric × 4，首件 c1_weather_summer_sunlit_pollen
- Carbon-03 pack_c3_culture_greyharbor_south × 6，首件 c3_gh_bld_shiprib_cantilever_sailor_inn
- Carbon-04 pack_c4_culture_morningstar_harvest_tourney × 3，首件 c4_ms_bld_royal_jousting_grandstand_pavilion
- Carbon-05 pack_c10_farmlands_pastures_and_fences × 11，首件 c10_frm_tool_thatch_shed
- Carbon-06 pack_c6_homeland_spawns_villages × 4，首件 c6_homeland_harbor_shipwood_cot
- Carbon-07 pack_c9_rare_encounter_clue_sites × 1，首件 c9_clu_century_fragrant_orchard
- Carbon-08 pack_c3_culture_commonwealth_copperanvil × 2，首件 c3_ca_bld_stepped_gable_assay_guildhall
- Carbon-09 pack_c1_premises_leasable_blueprints × 3，首件 c5_prem_antiquarian_vellum_bookshop
- Carbon-10 pack_c6_labyrinth_floors_and_ff_crystals × 6，首件 c6_lab_safehouse_ward_stele

### 第 6 波

- Carbon-01 pack_c3_culture_mistfen_apothecary_coven × 3，首件 c3_mf_bld_stilted_bamboo_apothecary_hall
- Carbon-02 pack_c9_rare_crops_orchards_and_crafts × 4，首件 c9_har_snowline_rockcandy_apple
- Carbon-03 pack_c1_flora_instanced_botany × 3，首件 c5_flr_winter_rime_snow_spruce
- Carbon-04 pack_c10_underdark_fungi_and_crystals × 2，首件 c10_udk_fungi_twin_violet_cap_tree
- Carbon-05 pack_c7_seasonal_crops_orchards_fish × 4，首件 c7_life_crisp_red_apple_tree
- Carbon-06 pack_c6_isekai_slow_life_homestead × 4，首件 c6_home_red_apple_tree
- Carbon-07 pack_c1_biomes_surface_wonders × 8，首件 c1_biome_astral_meteor_fulgurite_crater
- Carbon-08 pack_c2_maritime_vessels_islands × 2，首件 c2_sea_island_spice_caldera_lagoon
- Carbon-09 pack_c10_desert_oasis_and_volcanic_landforms × 1，首件 c10_dsv_redrock_slot_skyline
- Carbon-10 pack_c4_culture_mistfen_spore_alchemists_market × 6，首件 c4_mf_prem_alembic_elixir_apothecarion

### 第 7 波

- Carbon-01 pack_c6_isekai_slow_life_homestead × 4，首件 c6_home_wisteria_grape_trellis
- Carbon-02 pack_c7_seasonal_crops_orchards_fish × 1，首件 c7_life_early_sweet_cherry_tree
- Carbon-03 pack_c7_territory_town_building_kits × 2，首件 c7_town_granary_t1
- Carbon-04 pack_c10_ancient_ruins_and_shrines × 9，首件 c10_run_moss_roof_prayer_pavilion
- Carbon-05 pack_c10_coastal_saltmarsh_and_reefs × 2，首件 c10_cst_windbent_coastal_palm
- Carbon-06 pack_c10_temperate_and_birch_forests × 2，首件 c10_bir_wild_briar_rose_hedge
- Carbon-07 pack_c8_random_biome_landmarks × 9，首件 c8_lnd_shipwreck_reef_cove
- Carbon-08 pack_c11_carriages_ships_and_airships × 1，首件 c11_veh_striped_silk_aerostat
- Carbon-09 pack_c1_furnishings_interior_fixtures × 1，首件 c1_furn_morningstar_canopy_four_poster_bed
- Carbon-10 pack_c8_warfront_and_calamity_setpieces × 5，首件 c8_war_beacon_signal_tower

### 第 8 波

- Carbon-01 pack_c11_carriages_ships_and_airships × 1，首件 c11_veh_oceangoing_threemast_galleon
- Carbon-02 pack_c9_hub_social_exhibits_and_life × 1，首件 c9_exh_parasol_cafe_table_set
- Carbon-03 pack_c1_furnishings_interior_fixtures × 2，首件 c5_furn_carved_four_poster_draped_bed
- Carbon-04 pack_c10_roads_bridges_and_waystations × 1，首件 c10_rdw_highway_relay_pavilion
- Carbon-05 pack_c4_culture_ironthorn_frostpass_garrison × 1，首件 c4_it_garment_tattered_marchwarden_fur_cloak
- Carbon-06 pack_c2_wardrobe_fashion_dyes × 3，首件 c2_ward_cloak_greyharbor_storm_oilskin_cape
- Carbon-07 pack_c11_17race_civilian_wardrobe_a × 3，首件 c11_wda_dwf_highland_wool_cloak
- Carbon-08 pack_c11_mh_mid_tier_forged_arsenal × 8，首件 c11_mhg_glowsilk_spiderweb_mantilla
- Carbon-09 pack_c6_route_c_cloaks_hair_expressions × 10，首件 c6_rc_cloak_ash_wool
- Carbon-10 pack_c11_17race_civilian_wardrobe_b × 6，首件 c11_wdb_dragonborn_scaleweave_robe

### 第 9 波

- Carbon-01 pack_c11_17race_civilian_wardrobe_a × 5，首件 c11_wda_hum_coachman_oilskin_cape
- Carbon-02 pack_c11_17race_civilian_wardrobe_b × 5，首件 c11_wdb_ridgeborn_snowpeak_furmantle
- Carbon-03 pack_c9_signature_relics_and_garments × 3，首件 c9_sig_cloak_silvermoon_feather
- Carbon-04 pack_c7_route_c_soft_cloth_parts × 10，首件 c7_cloth_tail_brocade_formal_train
- Carbon-05 pack_c11_artisan_workshops_and_machines × 5，首件 c11_mch_alchemy_copper_still_tower
- Carbon-06 pack_c11_music_arts_and_collectibles × 9，首件 c11_col_brass_celestial_armillary
- Carbon-07 pack_c6_camp_feasts_and_tavern_dishes × 11，首件 c6_feast_cast_iron_camp_cauldron
- Carbon-08 pack_c8_warfront_and_calamity_setpieces × 5，首件 c8_war_leyline_stabilizer_anchor
- Carbon-09 pack_c10_roads_bridges_and_waystations × 8，首件 c10_rdw_peddler_awning_pack_stall
- Carbon-10 pack_c6_mh_monster_forged_gear × 3，首件 c6_mhg_arm_strigibear_plume_cloak

### 第 10 波

- Carbon-01 pack_c9_signature_relics_and_garments × 3，首件 c9_sig_cloak_copperanvil_scales
- Carbon-02 pack_c2_wardrobe_fashion_dyes × 4，首件 c2_ward_cloak_astral_nebula_mantle
- Carbon-03 pack_c8_deepwell_boss_arenas_and_relics × 12，首件 c8_dwb_mech_umbral_shutter_screen
- Carbon-04 pack_c6_camp_feasts_and_tavern_dishes × 11，首件 c6_feast_golden_fried_shrimp_basket
- Carbon-05 pack_c8_guild_commissions_and_chronicles × 6，首件 c8_chr_porcelain_voyage_pact
- Carbon-06 pack_c6_labyrinth_floors_and_ff_crystals × 4，首件 c6_lab_poison_dart_wall
- Carbon-07 pack_c10_ancient_ruins_and_shrines × 1，首件 c10_run_forester_antler_shrine
- Carbon-08 pack_c6_random_encounters_and_copy_audit × 8，首件 c6_enc_spilled_ale_barrels
- Carbon-09 pack_c7_mh_apex_monsters_and_gear × 2，首件 c7_apex_gear_redsand_frilldrake
- Carbon-10 pack_c7_legacy_wardrobe_zone_meta × 2，首件 c7_wzone_fish_tungoil_slicker

### 第 11 波

- Carbon-01 pack_c8_deepwell_boss_arenas_and_relics × 4，首件 c8_dwb_comm_live_prism_beetle_capture
- Carbon-02 pack_c6_random_encounters_and_copy_audit × 7，首件 c6_enc_hotspring_macaques
- Carbon-03 pack_c8_living_town_streets_and_squares × 1，首件 c8_str_stepped_stone_well
- Carbon-04 pack_c11_mh_ecosystem_mid_tier_beasts × 6，首件 c11_mhb_prt_firejet_lizard_flamesac
- Carbon-05 pack_c9_rare_encounter_clue_sites × 9，首件 c9_clu_unrusted_stone_blade
- Carbon-06 pack_c10_coastal_saltmarsh_and_reefs × 7，首件 c10_cst_bamboo_crabpot_stack
- Carbon-07 pack_c8_artisan_crafts_music_and_alchemy × 1，首件 c8_art_oxhide_double_headed_drum
- Carbon-08 pack_c11_mh_mid_tier_forged_arsenal × 1，首件 c11_mhg_frostshell_armadillo_shieldmaul
- Carbon-09 pack_c7_seasonal_crops_orchards_fish × 1，首件 c7_life_warm_straw_brood_nest
- Carbon-10 pack_c11_deepwell_traps_puzzles_and_camps × 10，首件 c11_trp_interfloor_beacon_save_pillar

### 第 12 波

- Carbon-01 pack_c6_mh_monster_ecology_parts × 3，首件 c6_mhe_part_gloomglow_medusa
- Carbon-02 pack_c6_mh_monster_forged_gear × 1，首件 c6_mhg_wep_goldhorn_drill_lance
- Carbon-03 pack_c11_music_arts_and_collectibles × 4，首件 c11_col_twinlug_copper_warmer
- Carbon-04 pack_c2_races_classes_builds × 4，首件 c2_rc_class_cinder_sorcerer
- Carbon-05 pack_c9_rare_crops_orchards_and_crafts × 3，首件 c9_har_thermostat_wine_cask
- Carbon-06 pack_c8_ranch_livestock_pets_and_coops × 5，首件 c8_rnch_warm_straw_egg_incubator
- Carbon-07 pack_c8_deepwell_boss_arenas_and_relics × 2，首件 c8_dwb_comm_darkriver_barge_trace
- Carbon-08 pack_c3_culture_astral_monastic_order × 2，首件 c3_as_dish_highland_frost_tea_astrolabe_set
- Carbon-09 pack_c2_relics_artifacts_curios × 4，首件 c2_relic_ss_golden_kingdom_sunken_scepter
- Carbon-10 pack_c10_alpine_snow_and_highland_flora × 1，首件 c10_alp_dwarven_boundary_cairn

### 第 13 波

- Carbon-01 pack_c2_culinary_tableware_feasts × 2，首件 c2_dish_casserole_mistfen_lotus_duck_soup
- Carbon-02 pack_c11_deepwell_traps_puzzles_and_camps × 1，首件 c11_trp_counterweight_drop_plate
- Carbon-03 pack_c9_grand_capital_core_plazas × 12，首件 c9_cap_wb_rootwoven_council_spire
- Carbon-04 pack_c9_grand_freeport_landmarks × 12，首件 c9_fpt_grand_adventurers_guild
- Carbon-05 pack_c1_buildings_civic_landmarks × 12，首件 c1_civic_copperanvil_blast_mint_armory
- Carbon-06 pack_c1_settlement_layouts_landmarks × 12，首件 c1_settle_planner_crossroad_market_town
- Carbon-07 pack_c1_buildings_rural_massing × 12，首件 c1_rural_greyharbor_saltpan_fisher_cot
- Carbon-08 pack_c11_artisan_workshops_and_machines × 11，首件 c11_mch_fruitwood_cured_smokehouse
- Carbon-09 pack_c6_guild_and_frontier_halls × 10，首件 c6_guild_stabled_waystation_inn
- Carbon-10 pack_c1_premises_leasable_blueprints × 3，首件 c5_prem_brass_pendulum_clockmaker_shop

### 第 14 波

- Carbon-01 pack_c1_buildings_civic_landmarks × 6，首件 c1_civic_brocade_silk_couture_atelier
- Carbon-02 pack_c9_grand_capital_core_plazas × 10，首件 c9_cap_wb_spring_lyric_stage
- Carbon-03 pack_c9_grand_freeport_landmarks × 9，首件 c9_fpt_deepwell_collar_plaza
- Carbon-04 pack_c2_monsters_isekai_ecology × 3，首件 c2_mon_boss_frostspine_ironclad_behemoth
- Carbon-05 pack_c3_culture_astral_monastic_order × 10，首件 c3_as_bld_starfall_vellum_cloister_library
- Carbon-06 pack_c4_culture_steppe_naadam_caravan_bazaar × 9，首件 c4_sk_prem_feltweaver_saddle_yurt_shop
- Carbon-07 pack_c3_culture_steppe_nomad_khanate × 8，首件 c3_sk_bld_falconer_relay_horse_station
- Carbon-08 pack_c6_homeland_spawns_villages × 9，首件 c6_homeland_human_postroad_stable
- Carbon-09 pack_c9_world_event_and_estate_blueprints × 4，首件 c9_blp_silk_dyehouse_branch
- Carbon-10 pack_c10_roads_bridges_and_waystations × 12，首件 c10_rdw_twinpier_covered_bridge

### 第 15 波

- Carbon-01 pack_c3_culture_commonwealth_copperanvil × 10，首件 c3_ca_bld_geothermal_malt_brewhouse
- Carbon-02 pack_c4_culture_greyharbor_shipyard_admiralty × 4，首件 c4_gh_bld_drydock_gantry_ropewalk_shed
- Carbon-03 pack_c11_deepwell_traps_puzzles_and_camps × 3，首件 c11_trp_geode_ward_timber_cabin
- Carbon-04 pack_c7_mh_apex_monsters_and_gear × 12，首件 c7_apex_icecrown_mammoth
- Carbon-05 pack_c7_homeland_micro_villages_b × 12，首件 c7_homeb_halfling_turf_archdoor_cot
- Carbon-06 pack_c1_labyrinth_structures_enclaves × 6，首件 c1_lab_obsidian_geothermal_forge_hut
- Carbon-07 pack_c2_fauna_natural_wildlife × 2，首件 c2_fauna_coastal_humpback_whale
- Carbon-08 pack_c4_culture_astral_order_scriptorium_sanctuary × 10，首件 c4_as_lab_starfall_resonator_vault
- Carbon-09 pack_c9_world_event_and_estate_blueprints × 10，首件 c9_blp_pinebough_lantern_waystation
- Carbon-10 pack_c6_homeland_spawns_villages × 10，首件 c6_homeland_demon_slate_cottage

### 第 16 波

- Carbon-01 pack_c7_mh_apex_monsters_and_gear × 12，首件 c7_apex_blacksteel_taildrake
- Carbon-02 pack_c4_culture_ironthorn_frostpass_garrison × 7，首件 c4_it_bld_frostpass_portcullis_tollgate
- Carbon-03 pack_c4_culture_morningstar_harvest_tourney × 9，首件 c4_ms_prem_sunwheat_bakery_teahouse
- Carbon-04 pack_c1_buildings_rural_massing × 2，首件 c5_rur_carpenter_sawhorse_joinery
- Carbon-05 pack_c7_territory_town_building_kits × 1，首件 c7_town_granary_t2
- Carbon-06 pack_c8_mh_subspecies_and_endgame_gear × 8，首件 c8_end_frostbone_archmammoth
- Carbon-07 pack_c10_ancient_ruins_and_shrines × 7，首件 c10_run_castle_turret_ruin
- Carbon-08 pack_c11_mh_ecosystem_mid_tier_beasts × 3，首件 c11_mhb_mon_windblade_horned_drake
- Carbon-09 pack_c7_deepwell_biomes_and_living_npcs × 12，首件 c7_dw_camp_cliff_lee_shelter
- Carbon-10 pack_c8_seasonal_festivals_and_fairs × 12，首件 c8_fest_summer_lantern_pier

### 第 17 波

- Carbon-01 pack_c7_territory_town_building_kits × 6，首件 c7_town_defense_barbican_t2
- Carbon-02 pack_c10_alpine_snow_and_highland_flora × 3，首件 c10_alp_windbent_slant_larch
- Carbon-03 pack_c2_maritime_vessels_islands × 12，首件 c2_sea_encounter_humpback_whale_spout_pod
- Carbon-04 pack_c8_random_biome_landmarks × 7，首件 c8_lnd_saltcrust_dry_pan
- Carbon-05 pack_c10_desert_oasis_and_volcanic_landforms × 12，首件 c10_dsv_ember_fissure_scoria_rock
- Carbon-06 pack_c10_temperate_and_birch_forests × 9，首件 c10_bir_purple_elderberry_thicket
- Carbon-07 pack_c11_mh_ecosystem_mid_tier_beasts × 7，首件 c11_mhb_mon_redrock_ramhorn_drake
- Carbon-08 pack_c1_biomes_surface_wonders × 10，首件 c1_biome_morningstar_chalk_escarpment
- Carbon-09 pack_c8_warfront_and_calamity_setpieces × 7，首件 c8_war_alarm_bronze_belfry
- Carbon-10 pack_c1_flora_instanced_botany × 1，首件 c5_flr_spring_blossom_cherry_tree

### 第 18 波

- Carbon-01 pack_c8_random_biome_landmarks × 9，首件 c8_lnd_sulfur_fumarole_vent
- Carbon-02 pack_c10_temperate_and_birch_forests × 4，首件 c10_bir_hazelnut_broadleaf_shrub
- Carbon-03 pack_c8_living_town_streets_and_squares × 3，首件 c8_str_gate_bulletin_kiosk
- Carbon-04 pack_c1_subterranean_six_strata × 3，首件 c1_sub_s4_mycelium_spore_bridge_fen
- Carbon-05 pack_c10_farmlands_pastures_and_fences × 3，首件 c10_frm_grape_timber_pergola
- Carbon-06 pack_c1_flora_instanced_botany × 1，首件 c1_flora_golden_wheat_ridge_row
- Carbon-07 pack_c9_deepwell_secret_floors_and_bosses × 12，首件 c9_dws_enc_thermal_steam_dryingshed
- Carbon-08 pack_c6_labyrinth_floors_and_ff_crystals × 8，首件 c6_lab_boss_bronze_gate
- Carbon-09 pack_c10_desert_oasis_and_volcanic_landforms × 7，首件 c10_dsv_dune_columnar_cactus
- Carbon-10 pack_c8_deepwell_boss_arenas_and_relics × 6，首件 c8_dwb_mech_centennial_throne_dais

### 第 19 波

- Carbon-01 pack_c11_carriages_ships_and_airships × 7，首件 c11_veh_greysail_brigantine_clipper
- Carbon-02 pack_c4_culture_pelagic_coral_sanctuary_regatta × 4，首件 c4_pi_island_geothermal_lagoon_turtle_cove
- Carbon-03 pack_c9_rare_encounter_clue_sites × 8，首件 c9_clu_upflow_frost_fount
- Carbon-04 pack_c7_seasonal_crops_orchards_fish × 3，首件 c7_life_crisp_white_radish
- Carbon-05 pack_c6_random_encounters_and_copy_audit × 9，首件 c6_enc_broken_axle_wagon
- Carbon-06 pack_c6_wow_mounts_caravans_companions × 8，首件 c6_mnt_magma_saddle_drake
- Carbon-07 pack_c7_deepwell_biomes_and_living_npcs × 12，首件 c7_dw_rime_ice_crystal_corridor
- Carbon-08 pack_c7_water_cascade_weather_recipes × 10，首件 c7_atmo_fog_winter_ridge_spindrift
- Carbon-09 pack_c10_coastal_saltmarsh_and_reefs × 7，首件 c10_cst_fishing_net_dryrack
- Carbon-10 pack_c6_mh_monster_ecology_parts × 5，首件 c6_mhe_redscale_wyvern

### 第 20 波

- Carbon-01 pack_c11_carriages_ships_and_airships × 9，首件 c11_veh_inland_flatbottom_grainbarge
- Carbon-02 pack_c9_rare_encounter_clue_sites × 4，首件 c9_clu_painted_bone_cave_arch
- Carbon-03 pack_c6_labyrinth_floors_and_ff_crystals × 5，首件 c6_lab_skywind_erosion_stratum
- Carbon-04 pack_c10_alpine_snow_and_highland_flora × 5，首件 c10_alp_icicle_draped_pillar
- Carbon-05 pack_c6_isekai_slow_life_homestead × 11，首件 c6_home_indigo_dye_stone_vat
- Carbon-06 pack_c8_deepwell_boss_arenas_and_relics × 12，首件 c8_dwb_mech_updraft_wind_shaft
- Carbon-07 pack_c7_seasonal_crops_orchards_fish × 4，首件 c7_life_ripe_rice_paddy_plot
- Carbon-08 pack_c8_interior_shops_and_guild_rooms × 12，首件 c8_shop_furn_silk_bolt_rack
- Carbon-09 pack_c10_ancient_ruins_and_shrines × 5，首件 c10_run_abandoned_minecart_track
- Carbon-10 pack_c11_artisan_workshops_and_machines × 12，首件 c11_mch_four_vat_stepped_dyeworks

### 第 21 波

- Carbon-01 pack_c6_isekai_slow_life_homestead × 10，首件 c6_home_hay_feeding_trough
- Carbon-02 pack_c8_warfront_and_calamity_setpieces × 5，首件 c8_war_defense_supply_wagon
- Carbon-03 pack_c9_hub_social_exhibits_and_life × 7，首件 c9_exh_carved_compass_fountain
- Carbon-04 pack_c3_culture_pelagic_eight_isles × 8，首件 c3_pi_island_sunken_navigator_monolith_atoll
- Carbon-05 pack_c10_coastal_saltmarsh_and_reefs × 6，首件 c10_cst_barnacle_shell_reef
- Carbon-06 pack_c10_underdark_fungi_and_crystals × 5，首件 c10_udk_fungi_speckled_jelly_cap
- Carbon-07 pack_c4_culture_mistfen_spore_alchemists_market × 5，首件 c4_mf_mon_lantern_spore_mire_toad
- Carbon-08 pack_c10_urban_streets_lanterns_and_clutter × 8，首件 c10_urb_vine_wood_trellis
- Carbon-09 pack_c6_wow_mounts_caravans_companions × 2，首件 c6_mnt_dapple_saddle_horse
- Carbon-10 pack_c10_desert_oasis_and_volcanic_landforms × 2，首件 c10_dsv_cliff_draped_bramble_bush

### 第 22 波

- Carbon-01 pack_c10_urban_streets_lanterns_and_clutter × 12，首件 c10_urb_burlap_grain_pallet
- Carbon-02 pack_c10_underdark_fungi_and_crystals × 4，首件 c10_udk_cryst_moonwhite_radial_spray
- Carbon-03 pack_c8_interior_shops_and_guild_rooms × 6，首件 c8_shop_furn_stepped_book_wall
- Carbon-04 pack_c8_living_town_streets_and_squares × 12，首件 c8_str_alley_clothesline_rack
- Carbon-05 pack_c9_deepwell_secret_floors_and_bosses × 12，首件 c9_dws_mon_cinder_twinhead_hound
- Carbon-06 pack_c9_hub_social_exhibits_and_life × 12，首件 c9_exh_behemoth_skull_plinth
- Carbon-07 pack_c1_furnishings_interior_fixtures × 10，首件 c5_furn_tavern_double_cask_tankard_rack
- Carbon-08 pack_c11_17race_civilian_wardrobe_b × 8，首件 c11_wdb_lizardfolk_reedweave_raincape
- Carbon-09 pack_c11_mh_mid_tier_forged_arsenal × 6，首件 c11_mhg_whitefur_apehide_hunting_coat
- Carbon-10 pack_c7_route_c_soft_cloth_parts × 6，首件 c7_cloth_cloak_ash_linen

### 第 23 波

- Carbon-01 pack_c11_17race_civilian_wardrobe_b × 9，首件 c11_wdb_drow_spidersilk_mantle
- Carbon-02 pack_c11_mh_mid_tier_forged_arsenal × 5，首件 c11_mhg_voltfin_sharktooth_lance
- Carbon-03 pack_c2_wardrobe_fashion_dyes × 12，首件 c2_ward_cloak_morningstar_heraldic_halfcape
- Carbon-04 pack_c7_legacy_wardrobe_zone_meta × 12，首件 c7_wzone_trade_silk_collar_coat
- Carbon-05 pack_c6_route_c_cloaks_hair_expressions × 6，首件 c6_rc_gorget_boiled_leather
- Carbon-06 pack_c9_signature_relics_and_garments × 12，首件 c9_sig_cape_captain_scarlet_broadcloth
- Carbon-07 pack_c6_mh_monster_forged_gear × 12，首件 c6_mhg_arm_redscale_cuirass
- Carbon-08 pack_c11_17race_civilian_wardrobe_a × 9，首件 c11_wda_helf_scholar_lapel_robe
- Carbon-09 pack_c1_furnishings_interior_fixtures × 12，首件 c5_furn_scholar_bookcase_scattered_scrolls
- Carbon-10 pack_c3_culture_marches_ironthorn × 7，首件 c3_it_furn_wolfpelt_bunk_alcove_bed

### 第 24 波

- Carbon-01 pack_c6_mh_monster_forged_gear × 6，首件 c6_mhg_wep_prism_beetle_lance
- Carbon-02 pack_c2_wardrobe_fashion_dyes × 6，首件 c5_wrd_head_pleated_linen_traveler_hood
- Carbon-03 pack_c3_culture_mistfen_apothecary_coven × 7，首件 c3_mf_garment_indigo_batik_herbalist_robe
- Carbon-04 pack_c3_culture_kingdom_morningstar × 9，首件 c3_ms_furn_stained_heraldic_hearth
- Carbon-05 pack_c11_17race_civilian_wardrobe_a × 12，首件 c11_wda_elf_teahouse_pleat_skirt
- Carbon-06 pack_c3_culture_greyharbor_south × 4，首件 c3_gh_furn_shipwheel_brass_lantern_chandelier
- Carbon-07 pack_c6_route_c_cloaks_hair_expressions × 8，首件 c6_rc_hair_shoulder_long
- Carbon-08 pack_c7_route_c_soft_cloth_parts × 1，首件 c7_cloth_hair_wavy_flowing_locks
- Carbon-09 pack_c9_signature_relics_and_garments × 8，首件 c9_sig_upper_goldbuckle_forgemaster_robe
- Carbon-10 pack_c3_culture_clockwork_relic_expedition × 6，首件 c3_cw_furn_pulley_tilt_drafting_workbench

### 第 25 波

- Carbon-01 pack_c2_weapons_tools_instruments × 10，首件 c2_wep_inst_greyharbor_pearl_concertina
- Carbon-02 pack_c9_signature_provenance_weapons × 12，首件 c9_wpn_cragbone_siege_greatmaul
- Carbon-03 pack_c6_mh_monster_ecology_parts × 12，首件 c6_mhe_part_ironscale_pangolin
- Carbon-04 pack_c6_random_encounters_and_copy_audit × 8，首件 c6_enc_stolen_tax_chest
- Carbon-05 pack_c11_tavern_banquets_and_regional_snacks × 12，首件 c11_snk_whole_crispy_suckling
- Carbon-06 pack_c6_camp_feasts_and_tavern_dishes × 4，首件 c6_feast_berry_cream_tart
- Carbon-07 pack_c2_culinary_tableware_feasts × 10，首件 c2_dish_shellbowl_steamed_mimic_crab_roe
- Carbon-08 pack_c4_culture_copperanvil_deepforge_railworks × 8，首件 c4_ca_dish_molten_cheese_stout_fondue_pot
- Carbon-09 pack_c9_rare_crops_orchards_and_crafts × 12，首件 c9_har_crispy_spiced_squab
- Carbon-10 pack_c11_deepwell_traps_puzzles_and_camps × 3，首件 c11_trp_shadow_cast_sundial_slab

### 第 26 波

- Carbon-01 pack_c2_weapons_tools_instruments × 3，首件 c2_wep_inst_copperanvil_brass_dulcimer
- Carbon-02 pack_c8_guild_commissions_and_chronicles × 12，首件 c8_chr_pasture_charter_post
- Carbon-03 pack_c2_culinary_tableware_feasts × 10，首件 c5_cul_earthen_stove_spiced_mulled_wine
- Carbon-04 pack_c11_music_arts_and_collectibles × 9，首件 c11_col_walnut_crank_grinder
- Carbon-05 pack_c10_roads_bridges_and_waystations × 8，首件 c10_rdw_border_stream_wood_barrier
- Carbon-06 pack_c2_races_classes_builds × 8，首件 c2_rc_class_frost_barbarian
- Carbon-07 pack_c8_artisan_crafts_music_and_alchemy × 9，首件 c8_art_firefly_wicker_lantern
- Carbon-08 pack_c9_rare_crops_orchards_and_crafts × 5，首件 c9_har_zisha_charcoal_teastove
- Carbon-09 pack_c2_relics_artifacts_curios × 8，首件 c2_relic_c_living_armor_colony_amber_core
- Carbon-10 pack_c6_camp_feasts_and_tavern_dishes × 5，首件 c6_feast_pan_seared_river_trout

### 第 27 波

- Carbon-01 pack_c4_culture_emerald_bough_starlight_sanctum × 5，首件 c4_eb_furn_heartwood_jacquard_silk_loom
- Carbon-02 pack_c7_tavern_feasts_brewing_crafts × 6，首件 c7_tav_sesame_crisp_biscuit_basket
- Carbon-03 pack_c8_ranch_livestock_pets_and_coops × 3，首件 c8_rnch_long_timber_water_trough
- Carbon-04 pack_c3_culture_concord_emerald_bough × 6，首件 c3_eb_furn_vine_inlaid_silk_display_rack
- Carbon-05 pack_c11_music_arts_and_collectibles × 12，首件 c11_col_gilt_tiered_pastry_stand
- Carbon-06 pack_c11_living_world_story_props_and_clues × 11，首件 c11_sty_mud_torn_greysail_banner
- Carbon-07 pack_c8_mh_subspecies_and_endgame_gear × 12，首件 c8_end_gear_rimefeather_nightstrigid
- Carbon-08 pack_c2_pets_companions × 2，首件 c2_pet_frost_husky_sled_dog
- Carbon-09 pack_c11_tavern_banquets_and_regional_snacks × 6，首件 c11_snk_saltcured_duckleg_pack
- Carbon-10 pack_c10_farmlands_pastures_and_fences × 5，首件 c10_frm_mossy_drystone_wall

### 第 28 波

- Carbon-01 pack_c8_ranch_livestock_pets_and_coops × 1，首件 c8_rnch_nocturnal_glider_squirrel
- Carbon-02 pack_c11_living_world_story_props_and_clues × 12，首件 c11_sty_lost_ale_yeast_crock
- Carbon-03 pack_c7_tavern_feasts_brewing_crafts × 9，首件 c7_tav_winter_spiced_mulled_brew
- Carbon-04 pack_c11_artisan_workshops_and_machines × 3，首件 c11_mch_pottery_kick_throw_wheel
- Carbon-05 pack_c4_culture_clockwork_grand_orrery_foundry × 5，首件 c4_cw_furn_pedal_gear_precision_lathe
- Carbon-06 pack_c10_ambient_wildlife_and_critters × 2，首件 c10_amb_slope_little_marmot
- Carbon-07 pack_c6_mh_monster_ecology_parts × 8，首件 c6_mhe_track_jadescale_waterbeast
- Carbon-08 pack_c8_artisan_crafts_music_and_alchemy × 9，首件 c8_art_brass_coiled_hunt_horn
- Carbon-09 pack_c7_seasonal_crops_orchards_fish × 3，首件 c7_life_bankside_landing_net
- Carbon-10 pack_c10_roads_bridges_and_waystations × 2，首件 c10_rdw_ford_stepping_stone_bridge

### 第 29 波

- Carbon-01 pack_c7_mh_apex_monsters_and_gear × 6，首件 c7_apex_part_darkmagnet_armorrhino
- Carbon-02 pack_c9_signature_provenance_weapons × 12，首件 c9_wpn_azurecluster_geode_staff
- Carbon-03 pack_c8_deepwell_boss_arenas_and_relics × 3，首件 c8_dwb_comm_frozen_lake_first_net
- Carbon-04 pack_c7_deepwell_biomes_and_living_npcs × 7，首件 c7_dw_deepwell_hundredth_threshold
- Carbon-05 pack_c2_quests_factions_contracts × 5，首件 c2_qf_faction_wayfarer_cartographer_guild
- Carbon-06 pack_c11_17race_civilian_wardrobe_a × 1，首件 c11_wda_gnm_goggle_leather_aviator
- Carbon-07 pack_c11_tavern_banquets_and_regional_snacks × 4，首件 c11_snk_stout_roast_porkknuckle
- Carbon-08 pack_c8_interior_shops_and_guild_rooms × 2，首件 c8_shop_furn_pitch_resonance_desk
- Carbon-09 pack_c2_races_classes_builds × 3，首件 c2_rc_race_astral_bladekin
- Carbon-10 pack_c2_fauna_natural_wildlife × 1，首件 c2_fauna_pine_red_squirrel

### 第 30 波

- Carbon-01 pack_c7_mh_apex_monsters_and_gear × 9，首件 c7_apex_gear_goldplate_scorpking
- Carbon-02 pack_c7_deepwell_biomes_and_living_npcs × 5，首件 c7_dw_npc_veteran_stony_field
- Carbon-03 pack_c8_guild_commissions_and_chronicles × 5，首件 c8_chr_harbor_customs_counter
- Carbon-04 pack_c9_rare_crops_orchards_and_crafts × 3，首件 c9_har_fruitwood_smoked_venison
- Carbon-05 pack_c7_legacy_wardrobe_zone_meta × 1，首件 c7_wzone_alch_splashguard_bib
- Carbon-06 pack_c9_deepwell_secret_floors_and_bosses × 2，首件 c9_dws_rel_starhusk_mantis_blade
- Carbon-07 pack_c9_hub_social_exhibits_and_life × 1，首件 c9_exh_auction_gavel_rostrum
- Carbon-08 pack_c2_wardrobe_fashion_dyes × 1，首件 c2_ward_face_clockwork_brass_monocle
- Carbon-09 pack_c10_ambient_wildlife_and_critters × 1，首件 c10_amb_gobi_longleg_jerboa
- Carbon-10 pack_c9_signature_provenance_weapons × 6，首件 c9_wpn_coral_tidepart_trident

### 第 31 波

- Carbon-01 pack_c8_living_town_streets_and_squares × 1，首件 c8_str_nightlamp_hitching_post
- Carbon-02 pack_c10_urban_streets_lanterns_and_clutter × 1，首件 c10_urb_bootblack_footrest
- Carbon-03 pack_c9_signature_provenance_weapons × 5，首件 c9_wpn_brasswheel_repeating_crossbow
- Carbon-04 pack_c9_signature_relics_and_garments × 1，首件 c9_sig_relic_copperanvil_warmjade
- Carbon-05 pack_c11_music_arts_and_collectibles × 2，首件 c11_col_steppe_horsehead_fiddle
- Carbon-06 pack_c11_living_world_story_props_and_clues × 2，首件 c11_sty_carved_box_betrothal_band
- Carbon-07 pack_c8_mh_subspecies_and_endgame_gear × 1，首件 c8_end_gear_thunderhoof_violetstag

## 发给 Session 2

~~~text
读取 all_waves_remediation_schedule.json 与 docs/voxel_v3_skills/00_CORE_VOXEL_V3_AND_ADMISSION_STANDARD.md，按每条 skillRef 打开分类规范。
等原制作波次合并后开始。按 wave 顺序执行，波内每个 Carbon 只改自己 writePaths 内分配的 entries。共享文件跨波串行，遇到新增共用依赖先重排。
逐件按 metric、threshold、fixActionZh 修正，先 P0 后 P1，附带 P2 一并复核。保留 ID、交互、预算版、原导出和 Tier A。禁止通过修改门槛或空元数据消警。
每件跑 npm run eng:v3-admission -- --entry ID --strict-v3 和 npm run eng:v3-scan -- --entry ID --json。整波跑 npm run eng:packs，复测两级模型并交前后数据、三视图、剖切或动作证据。
坡差是中心放置风险，机械项需要逐面看图。缓冲批次只估算单遍提交。复测 30 栋街区和地形接缝后再判生产通过。
~~~

# V3.1 返修派工单

范围 Wave 1-2，LOD0 + LOD1。筛选 P0 / P1 / P2。
已测 347 件，未升级跳过 0 件，有记录 346 件。排入 337 件，共 5 波。

每条记录只计一个最高严重度。涉及资产可跨级，按最高级归类的资产互斥。P2 单独成单已关闭，同件附带的 P2 仍供复核。

| 等级 | 记录 | 涉及资产 | 按最高级归类 |
|---|---:|---:|---:|
| P0_BLOCKER | 143 | 143 | 143 |
| P1_MUST_FIX | 771 | 316 | 194 |
| P2_POLISH | 94 | 85 | 9 |

| 类别 | 已测 | 有记录 | P0 | P1 | P2 |
|---|---:|---:|---:|---:|
| buildings_and_architecture | 311 | 310 | 124 | 753 | 72 |
| small_props_culinary_relics | 30 | 30 | 19 | 11 | 19 |
| furnishings_and_interiors | 6 | 6 | 0 | 7 | 3 |

## 检出项

- hub_vertex_budget_bloat × 299
- slope_foundation_gap × 272
- baked_interior_coupling × 167
- missing_shell_spec × 167
- small_prop_vertex_budget_bloat × 30
- stamp_density_outlier × 29
- mechanical_detail_review × 17
- fake_silhouette_or_boxiness × 13
- furniture_vertex_budget_bloat × 6
- mirrored_exterior_repetition × 4
- missing_support_surface_meta × 4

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
| c7_homeb_drow_glowcap_waypavilion | P0 | 385312 / 111876 | hub_vertex_budget_bloat、slope_foundation_gap、stamp_density_outlier |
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
- Carbon-06 pack_c7_homeland_micro_villages_b × 12，首件 c7_homeb_drow_glowcap_waypavilion
- Carbon-07 pack_c1_premises_leasable_blueprints × 12，首件 c1_prem_astral_vellum_scriptorium_shop
- Carbon-08 pack_c7_territory_town_building_kits × 9，首件 c7_town_guild_t3
- Carbon-09 pack_c9_world_event_and_estate_blueprints × 10，首件 c9_blp_seaview_tavern_branch
- Carbon-10 pack_c8_interior_shops_and_guild_rooms × 8，首件 c8_shop_heavy_armor_fitting_hall

### 第 2 波

- Carbon-01 pack_c7_territory_town_building_kits × 12，首件 c7_town_tavern_t3
- Carbon-02 pack_c6_homeland_spawns_villages × 5，首件 c6_homeland_orc_hide_yurt_lodge
- Carbon-03 pack_c9_deepwell_secret_floors_and_bosses × 4，首件 c9_dws_enc_geode_scriptorium_vault
- Carbon-04 pack_c1_labyrinth_structures_enclaves × 6，首件 c1_lab_golden_country_hearth_farmhouse
- Carbon-05 pack_c6_guild_and_frontier_halls × 9，首件 c6_guild_mercenary_drill_hall
- Carbon-06 pack_c8_living_town_streets_and_squares × 11，首件 c8_str_locust_shade_court
- Carbon-07 pack_c1_premises_leasable_blueprints × 3，首件 c5_prem_antiquarian_vellum_bookshop
- Carbon-08 pack_c10_ancient_ruins_and_shrines × 9，首件 c10_run_moss_roof_prayer_pavilion
- Carbon-09 pack_c8_warfront_and_calamity_setpieces × 5，首件 c8_war_beacon_signal_tower
- Carbon-10 pack_c10_roads_bridges_and_waystations × 1，首件 c10_rdw_highway_relay_pavilion

### 第 3 波

- Carbon-01 pack_c6_homeland_spawns_villages × 4，首件 c6_homeland_harbor_shipwood_cot
- Carbon-02 pack_c7_territory_town_building_kits × 2，首件 c7_town_granary_t1
- Carbon-03 pack_c9_grand_capital_core_plazas × 12，首件 c9_cap_wb_rootwoven_council_spire
- Carbon-04 pack_c9_grand_freeport_landmarks × 12，首件 c9_fpt_grand_adventurers_guild
- Carbon-05 pack_c1_buildings_civic_landmarks × 12，首件 c1_civic_copperanvil_blast_mint_armory
- Carbon-06 pack_c1_settlement_layouts_landmarks × 12，首件 c1_settle_planner_crossroad_market_town
- Carbon-07 pack_c1_buildings_rural_massing × 12，首件 c1_rural_greyharbor_saltpan_fisher_cot
- Carbon-08 pack_c6_guild_and_frontier_halls × 10，首件 c6_guild_stabled_waystation_inn
- Carbon-09 pack_c1_premises_leasable_blueprints × 3，首件 c5_prem_brass_pendulum_clockmaker_shop
- Carbon-10 pack_c9_world_event_and_estate_blueprints × 4，首件 c9_blp_silk_dyehouse_branch

### 第 4 波

- Carbon-01 pack_c1_buildings_civic_landmarks × 6，首件 c1_civic_brocade_silk_couture_atelier
- Carbon-02 pack_c9_grand_capital_core_plazas × 10，首件 c9_cap_wb_spring_lyric_stage
- Carbon-03 pack_c9_grand_freeport_landmarks × 9，首件 c9_fpt_deepwell_collar_plaza
- Carbon-04 pack_c6_homeland_spawns_villages × 9，首件 c6_homeland_human_postroad_stable
- Carbon-05 pack_c10_roads_bridges_and_waystations × 12，首件 c10_rdw_twinpier_covered_bridge
- Carbon-06 pack_c7_homeland_micro_villages_b × 12，首件 c7_homeb_halfling_turf_archdoor_cot
- Carbon-07 pack_c1_labyrinth_structures_enclaves × 6，首件 c1_lab_obsidian_geothermal_forge_hut
- Carbon-08 pack_c1_buildings_rural_massing × 2，首件 c5_rur_carpenter_sawhorse_joinery
- Carbon-09 pack_c7_territory_town_building_kits × 1，首件 c7_town_granary_t2
- Carbon-10 pack_c10_ancient_ruins_and_shrines × 7，首件 c10_run_castle_turret_ruin

### 第 5 波

- Carbon-01 pack_c6_homeland_spawns_villages × 10，首件 c6_homeland_demon_slate_cottage
- Carbon-02 pack_c7_territory_town_building_kits × 6，首件 c7_town_defense_barbican_t2
- Carbon-03 pack_c8_warfront_and_calamity_setpieces × 7，首件 c8_war_alarm_bronze_belfry
- Carbon-04 pack_c8_living_town_streets_and_squares × 3，首件 c8_str_gate_bulletin_kiosk
- Carbon-05 pack_c9_deepwell_secret_floors_and_bosses × 9，首件 c9_dws_enc_thermal_steam_dryingshed
- Carbon-06 pack_c8_interior_shops_and_guild_rooms × 6，首件 c8_shop_furn_stepped_book_wall
- Carbon-07 pack_c10_roads_bridges_and_waystations × 2，首件 c10_rdw_ford_stepping_stone_bridge

## 发给 Session 2

~~~text
读取 wave01_02_remediation_schedule.json 与 docs/voxel_v3_skills/00_CORE_VOXEL_V3_AND_ADMISSION_STANDARD.md，按每条 skillRef 打开分类规范。
等原制作波次合并后开始。按 wave 顺序执行，波内每个 Carbon 只改自己 writePaths 内分配的 entries。共享文件跨波串行，遇到新增共用依赖先重排。
逐件按 metric、threshold、fixActionZh 修正，先 P0 后 P1，附带 P2 一并复核。保留 ID、交互、预算版、原导出和 Tier A。禁止通过修改门槛或空元数据消警。
每件跑 npm run eng:v3-admission -- --entry ID --strict-v3 和 npm run eng:v3-scan -- --entry ID --json。整波跑 npm run eng:packs，复测两级模型并交前后数据、三视图、剖切或动作证据。
坡差是中心放置风险，机械项需要逐面看图。缓冲批次只估算单遍提交。复测 30 栋街区和地形接缝后再判生产通过。
~~~

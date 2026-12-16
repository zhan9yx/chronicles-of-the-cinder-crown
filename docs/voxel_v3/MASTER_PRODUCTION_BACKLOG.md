# 全库生产与返工总台账（Single Source of Truth）

> 更新时间：`2026-12-16 18:12 +08:00` | 机读总账：[MASTER_PRODUCTION_BACKLOG.json](MASTER_PRODUCTION_BACKLOG.json)
> 合并数据源：[POST_W13_DELTA_STANDARD_AUDIT.json](POST_W13_DELTA_STANDARD_AUDIT.json)（`be8a991`）+ Astra Turn 15（`9359ff7`）+ [batch_20261216_02_review.json](../review_annotations/batch_20261216_02_review.json) + [complex_studies.json](complex_studies.json) + 实际 `LA01–LA18` 路由清单。
> **强制规则**：以后所有云端派单、Watchdog 续推与合并收口必须从本文件读取精确 `entry.id`，严禁凭记忆估算或使用 `H1`/`H2` 旧草稿。

## 一、核心基线与状态澄清

- **全库总规模**：`104` 包 / `2,697` 件资产（其中 `150` 件天气/瀑布/表情/剧情数据属于引擎替换项，不进体素雕塑队列；世界可达 `2,547` 件）。
- **核心生物族群新建**：**`30/30` 已全部完成**（`core` 9 族 + `hostiles` 7 族 + `wildlife` 14 族，`missingLooks: 0`，已在 `be8a991` 上线）。
- **云端 3 会话现状**：**目前全部 3 个会话都在跑历史建筑**（Session 5 标题 `5-独立生物族群专场` 为历史旧名，自 `LA03` 起已转跑建筑）。
- **单次打包规则**：自 `LA21+` 起，云端内部仍按 10 栋 5x1 独立验收，但**每 30 栋合并打成 1 个大 ZIP、只出 1 张下载卡片**（见 `AGENTS.md` §1.1）。

## 二、五大轨道总盘账（去重无遗漏）

### 轨道 A：历史建筑 Skill 15 精雕（`B1_BUILDINGS`，总计 `393` 栋）— 进行中
- **已上线 GitHub Pages（`6a45be5` / `850938c`）**：`120` 栋（`LA01–LA08`、`LA10–LA13`）
- **本地已接线完、即将推上线**：`60` 栋（`LA09`、`LA14–LA18`；上线后累计 **`180 / 393`**，10 个主力包中 9 个 100%，`pack_c7_territory_town_building_kits` `24/30` 剩 6 栋）
- **云端在途（`Gemini Neon`，3 个 30 栋大包）**：`90` 栋
  - Session 2：`LA21–LA23` -> `session2-LA21-23-30b.zip`（30 栋）
  - Session 4：`LA24–LA26` -> `session4-LA24-26-30b.zip`（30 栋）
  - Session 5：`LA19 + LA20 + LA27` -> `session5-LA19-20-27-30b.zip`（30 栋，暂存满 30 再打包）
- **尚未派发（`LA28–LA40`）**：**`123` 栋**（4 个合并大包：`LA28-30` 30 栋、`LA31-33` 30 栋、`LA34-36` 30 栋、`LA37-40` 33 栋）。
- **后续轻量元数据补口（不重雕外壳）**：393 栋外壳精雕完结后，统一补 1 次 Turn 14 `RoomKit` / `architecture` 街口声明元数据（消除 `world_unverified`）及剩余干池水景 `waterLayout`（当前已有 7 处挂载 3D `waterLayout`）。

### 轨道 B：非建筑存量 Post-W13 增量返工（去重 `521` 件 = `914 - 393`）— 未派发
- **建筑收尾后可直接开工（不依赖 Astra Turn 16，共 `255` 件）**：
  - `B2_WATER` 3D 程序化水景（非建筑）：**31** 件（含 `exemplar_arcade`、水渠、马槽、莲池、深井暗闸等）
  - `B3_HEARTH_KINETIC` 炉膛烟道与机械端口（非建筑）：**32** 件
  - `B4_FLORA_WONDERS` 参数化植被与地貌奇观（主桶去重）：**16** 件（原始 18 件，2 件重叠 `B2`；旧 4 类植被几何缺陷已清零）
  - `B5_ATOMIC_PORTS` 家具/货架/箱柜/工作台/载具拆件（不含食物）：**176** 件
- **须等 Astra Turn 16 底层引擎落地后再开工（避免返工两次，共 `266` 件）**：
  - `B5_ATOMIC_PORTS` 食物拼盘/餐板/餐具：**62** 件（结合 `WP-15H` 餐食绑定接口一步到位）
  - `B6_CREATURES_WEARABLES` 生物与穿戴：**204** 件（遗留包 P0 口腔/关节裂隙生物 191 件 + `wildlife` 14 族严检告警 13 件；`core` 0 告警、`hostiles` 0 告警、旧穿戴间隙 0 告警）

### 轨道 C：Turn 15 最新规则新增与扩查（`9359ff7` 新引入）— 等 Astra Turn 16
- **Batch 2 用户批注（16 件，7 件与 914 重叠，净新增 9 件含 1 件 GOOD 基准 -> 净新增 8 件待处置）**：
  - 5 件局部雕刻、4 件引擎+资产联调、3 件先修公共动作再复验、3 件保留雕刻补交互绑定（两道餐食 + 绯绒披风）、1 件 GOOD 基准（`cfam_boar_bramble_wild`）。
- **Turn 15 同源扩查池（先跑新门禁自动扫描，不预设全部重做）**：
  - 生物：`30` 个核心生物族群（`WP-15F` 截面/遮眼 + `WP-15J` 跨驱动姿态验收）
  - 食物/宴席：`32` 件宴席资产（`WP-15H` 餐食绑定与幂等用餐）
  - 服装/软布：`32` 件软布/披风/服饰资产（`WP-15I` 软布区真实面板）
- **超大建筑群原型模块（Skill 19，新建，共 `22` 个模块原型）**：
  - `CX01` 中庭大酒店：`11` 个原型（192x160x76m / 2,884 逻辑单元）
  - `CX02` 皇宫建筑群：`11` 个原型（192x160x32m / 628 逻辑单元）
  - `CX03` 组合复审（拼装、通达与帧率验真）

### 轨道 D：底层引擎与基础设施（Astra 负责）
- **Astra Turn 16（进行中）**：自主拆解并实现 `WP-15A..WP-15P`（足底/步态/摆臂/吃草/重击/史莱姆/骑乘/餐饮/软布/姿态门禁 + 超大建筑群索引/门洞/流式/合批/选址存档/验收）。
- **后续**：150 件引擎替换项（天气/瀑布/表情/沙盘）接入 GPU 粒子/雾场/面部状态机；本地 `main` 与远端合流后统一串行补跑全量测试基线。

### 轨道 E：暂停项与人工签收
- **剧情工厂（Session 3）**：按用户要求暂停（已有 31 篇故事 / 301 张世界观卡）。
- **展馆人工签收（`eng:review -- --strict`）**：**`41` 项**待实机录像/截图签收（Batch 1 `25` 项 + Batch 2 `16` 项）。

## 三、待派建筑精确清单（`LA28–LA40`，共 `123` 栋）

### 建议大包 `LA28-30-30b.zip`（30 栋：LA28 + LA29 + LA30）
- **LA28（10 栋）**
  - `src/content/packs/settlement_layouts/territory_town_building_kits/`（`pack_c7_territory_town_building_kits`，6 栋）：`c7_town_defense_barbican_t2`, `c7_town_guild_t3`, `c7_town_housing_rowhouse_t2`, `c7_town_lord_manor_t3`, `c7_town_market_arcade_t3`, `c7_town_tavern_t3`
  - `src/content/packs/buildings_rural/`（`pack_c1_buildings_rural_massing`，4 栋）：`c1_rural_mistfen_reed_herb_drying_yard`, `c5_rur_beekeeper_lavender_apiary_cottage`, `c5_rur_carpenter_sawhorse_joinery`, `c5_rur_forester_antler_trophy_cabin`
- **LA29（10 栋）**
  - `src/content/packs/buildings_rural/`（`pack_c1_buildings_rural_massing`，5 栋）：`c5_rur_hillside_shepherd_stonecroft`, `c5_rur_lakeside_angler_net_boathouse`, `c5_rur_orchard_cider_press_barn`, `c5_rur_stilted_timber_granary`, `c5_rur_waterwheel_grain_mill`
  - `src/content/packs/buildings_rural/farmlands_pastures_and_fences/`（`pack_c10_farmlands_pastures_and_fences`，2 栋）：`c10_frm_timber_water_windmill`, `c10_frm_tool_thatch_shed`
  - `src/content/packs/cultures/seasonal_festivals_and_fairs/`（`pack_c8_seasonal_festivals_and_fairs`，3 栋）：`c8_fest_autumn_pumpkin_arcade`, `c8_fest_spring_bunting_gate`, `c8_fest_summer_lantern_pier`
- **LA30（10 栋）**
  - `src/content/packs/cultures/seasonal_festivals_and_fairs/`（`pack_c8_seasonal_festivals_and_fairs`，1 栋）：`c8_fest_winter_solstice_pavilion`
  - `src/content/packs/biomes/ancient_ruins_and_shrines/`（`pack_c10_ancient_ruins_and_shrines`，8 栋）：`c10_run_castle_turret_ruin`, `c10_run_dwarven_furnace_ruin`, `c10_run_half_collapsed_cloister`, `c10_run_moss_roof_prayer_pavilion`, `c10_run_rusted_winch_gatehouse`, `c10_run_summit_brass_observatory`, `c10_run_sunken_stairwell_mouth`, `c10_run_vine_broken_belfry`
  - `src/content/packs/cultures/neutral_astral_monastic_order/`（`pack_c3_culture_astral_monastic_order`，1 栋）：`c3_as_bld_alabaster_zenith_observatory`

### 建议大包 `LA31-33-30b.zip`（30 栋：LA31 + LA32 + LA33）
- **LA31（10 栋）**
  - `src/content/packs/cultures/neutral_astral_monastic_order/`（`pack_c3_culture_astral_monastic_order`，1 栋）：`c3_as_bld_starfall_vellum_cloister_library`
  - `src/content/packs/cultures/neutral_clockwork_relic_expedition/`（`pack_c3_culture_clockwork_relic_expedition`，2 栋）：`c3_cw_bld_pendulum_chronometer_bellhouse`, `c3_cw_bld_skylight_truss_drafting_hall`
  - `src/content/packs/cultures/commonwealth_copperanvil/`（`pack_c3_culture_commonwealth_copperanvil`，2 栋）：`c3_ca_bld_geothermal_malt_brewhouse`, `c3_ca_bld_stepped_gable_assay_guildhall`
  - `src/content/packs/cultures/concord_emerald_bough/`（`pack_c3_culture_concord_emerald_bough`，2 栋）：`c3_eb_bld_canopy_herb_tea_house`, `c3_eb_bld_heartwood_moonwell_pavilion`
  - `src/content/packs/cultures/kingdom_greyharbor_south/`（`pack_c3_culture_greyharbor_south`，2 栋）：`c3_gh_bld_coral_arcade_customs_house`, `c3_gh_bld_shiprib_cantilever_sailor_inn`
  - `src/content/packs/cultures/kingdom_morningstar/`（`pack_c3_culture_kingdom_morningstar`，1 栋）：`c3_ms_bld_abbey_meadery_cloister`
- **LA32（10 栋）**
  - `src/content/packs/cultures/kingdom_morningstar/`（`pack_c3_culture_kingdom_morningstar`，1 栋）：`c3_ms_bld_griffin_chancery_manor`
  - `src/content/packs/cultures/marches_ironthorn/`（`pack_c3_culture_marches_ironthorn`，2 栋）：`c3_it_bld_crenellated_signal_watchhouse`, `c3_it_bld_smoked_larch_pelt_storehouse`
  - `src/content/packs/cultures/neutral_mistfen_apothecary_coven/`（`pack_c3_culture_mistfen_apothecary_coven`，2 栋）：`c3_mf_bld_indigo_dyeworks_drying_pavilion`, `c3_mf_bld_stilted_bamboo_apothecary_hall`
  - `src/content/packs/cultures/pelagic_eight_isles/`（`pack_c3_culture_pelagic_eight_isles`，2 栋）：`c3_pi_bld_obsidian_coral_navigator_shrine`, `c3_pi_bld_palm_thatch_pearl_diver_lodge`
  - `src/content/packs/cultures/neutral_steppe_nomad_khanate/`（`pack_c3_culture_steppe_nomad_khanate`，2 栋）：`c3_sk_bld_falconer_relay_horse_station`, `c3_sk_bld_golden_horn_council_pavilion`
  - `src/content/packs/cultures/astral_order_scriptorium_sanctuary/`（`pack_c4_culture_astral_order_scriptorium_sanctuary`，1 栋）：`c4_as_bld_celestial_sundial_scriptorium`
- **LA33（10 栋）**
  - `src/content/packs/cultures/astral_order_scriptorium_sanctuary/`（`pack_c4_culture_astral_order_scriptorium_sanctuary`，1 栋）：`c4_as_lab_starfall_resonator_vault`
  - `src/content/packs/cultures/clockwork_grand_orrery_foundry/`（`pack_c4_culture_clockwork_grand_orrery_foundry`，2 栋）：`c4_cw_bld_grand_brass_orrery_rotunda`, `c4_cw_prem_chronometer_lens_tinker_shop`
  - `src/content/packs/cultures/copperanvil_deepforge_railworks/`（`pack_c4_culture_copperanvil_deepforge_railworks`，2 栋）：`c4_ca_bld_blast_furnace_trip_hammer_foundry`, `c4_ca_lab_minecart_turntable_switchhouse`
  - `src/content/packs/cultures/emerald_bough_starlight_sanctum/`（`pack_c4_culture_emerald_bough_starlight_sanctum`，2 栋）：`c4_eb_bld_silverloom_brocade_atelier`, `c4_eb_prem_moonpetal_perfumery_boutique`
  - `src/content/packs/cultures/greyharbor_shipyard_admiralty/`（`pack_c4_culture_greyharbor_shipyard_admiralty`，2 栋）：`c4_gh_bld_drydock_gantry_ropewalk_shed`, `c4_gh_bld_maritime_prize_auction_rotunda`
  - `src/content/packs/cultures/ironthorn_frostpass_garrison/`（`pack_c4_culture_ironthorn_frostpass_garrison`，1 栋）：`c4_it_bld_frostpass_portcullis_tollgate`

### 建议大包 `LA34-36-30b.zip`（30 栋：LA34 + LA35 + LA36）
- **LA34（10 栋）**
  - `src/content/packs/cultures/ironthorn_frostpass_garrison/`（`pack_c4_culture_ironthorn_frostpass_garrison`，1 栋）：`c4_it_bld_timber_hotspring_bath_barracks`
  - `src/content/packs/cultures/mistfen_spore_alchemists_market/`（`pack_c4_culture_mistfen_spore_alchemists_market`，2 栋）：`c4_mf_bld_floating_bamboo_herb_bazaar`, `c4_mf_prem_alembic_elixir_apothecarion`
  - `src/content/packs/cultures/morningstar_harvest_tourney/`（`pack_c4_culture_morningstar_harvest_tourney`，2 栋）：`c4_ms_bld_royal_jousting_grandstand_pavilion`, `c4_ms_prem_sunwheat_bakery_teahouse`
  - `src/content/packs/cultures/pelagic_coral_sanctuary_regatta/`（`pack_c4_culture_pelagic_coral_sanctuary_regatta`，2 栋）：`c4_pi_bld_basalt_tidal_pearl_workshop`, `c4_pi_bld_canoehouse_outrigger_boathall`
  - `src/content/packs/cultures/steppe_naadam_caravan_bazaar/`（`pack_c4_culture_steppe_naadam_caravan_bazaar`，2 栋）：`c4_sk_bld_caravan_camel_wool_exchange`, `c4_sk_prem_feltweaver_saddle_yurt_shop`
  - `src/content/packs/labyrinth_structures/`（`pack_c1_labyrinth_structures_enclaves`，1 栋）：`c1_lab_aquifer_crystal_survey_shelter`
- **LA35（10 栋）**
  - `src/content/packs/labyrinth_structures/`（`pack_c1_labyrinth_structures_enclaves`，10 栋）：`c1_lab_dwarven_runic_ward_stone_lodge`, `c1_lab_enclave_deep_forge_rail_outpost`, `c1_lab_enclave_shadow_caravan_delver_camp`, `c1_lab_enclave_sporelight_myconid_wharf`, `c1_lab_enclave_sunken_crown_cistern_ward`, `c1_lab_golden_country_hearth_farmhouse`, `c1_lab_karst_river_stonewheel_watermill`, `c1_lab_monster_chef_ironpot_safehouse`, `c1_lab_obsidian_geothermal_forge_hut`, `c1_lab_orcish_subterranean_granary_cabin`
- **LA36（10 栋）**
  - `src/content/packs/labyrinth_structures/`（`pack_c1_labyrinth_structures_enclaves`，1 栋）：`c1_lab_sunken_stone_timber_cottage`
  - `src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/`（`pack_c11_deepwell_traps_puzzles_and_camps`，5 栋）：`c11_trp_biolume_spore_safe_lodge`, `c11_trp_geode_ward_timber_cabin`, `c11_trp_icecavern_stove_felt_tent`, `c11_trp_magma_shield_basalt_shelter`, `c11_trp_moss_stone_refuge_hut`
  - `src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/`（`pack_c6_labyrinth_floors_and_ff_crystals`，4 栋）：`c6_lab_boss_bronze_gate`, `c6_lab_campfire_supply_niche`, `c6_lab_portcullis_lift_gate`, `c6_lab_relief_vault_corridor`

### 建议大包 `LA37-40-33b.zip`（33 栋：LA37 + LA38 + LA39 + LA40）
- **LA37（10 栋）**
  - `src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/`（`pack_c6_labyrinth_floors_and_ff_crystals`，1 栋）：`c6_lab_safehouse_ward_stele`
  - `src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/`（`pack_c7_deepwell_biomes_and_living_npcs`，6 栋）：`c7_dw_camp_adit_supply_hearth`, `c7_dw_camp_cliff_lee_shelter`, `c7_dw_camp_dark_river_boatyard`, `c7_dw_camp_glowmoss_apothecary`, `c7_dw_camp_outpost_pavilion`, `c7_dw_camp_winch_cage_station`
  - `src/content/packs/labyrinth_structures/deepwell_boss_arenas_and_relics/`（`pack_c8_deepwell_boss_arenas_and_relics`，3 栋）：`c8_dwb_mech_cable_drawbridge_pier`, `c8_dwb_mech_centennial_throne_dais`, `c8_dwb_mech_hydro_floodgate_arch`
- **LA38（10 栋）**
  - `src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/`（`pack_c9_deepwell_secret_floors_and_bosses`，10 栋）：`c9_dws_enc_abyss_echo_organ_chapel`, `c9_dws_enc_alchemist_hermetic_cellar`, `c9_dws_enc_blind_smith_forgehut`, `c9_dws_enc_cliffwall_cantilever_lodge`, `c9_dws_enc_darkriver_skiff_wharfhouse`, `c9_dws_enc_expedition_memorial_camp`, `c9_dws_enc_geode_scriptorium_vault`, `c9_dws_enc_glowspring_rest_pavilion`, `c9_dws_enc_lost_miner_stonehut`, `c9_dws_enc_myconid_grove_bazaar`
- **LA39（10 栋）**
  - `src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/`（`pack_c9_deepwell_secret_floors_and_bosses`，10 栋）：`c9_dws_enc_sanctum_bronze_vaulthouse`, `c9_dws_enc_subterranean_moss_conservatory`, `c9_dws_enc_thermal_steam_dryingshed`, `c9_dws_enc_warden_refuge_sanctum`, `c9_dws_str_biolume_moss_stair`, `c9_dws_str_deep_vent_ladder_shaft`, `c9_dws_str_echo_resonance_seal_pillar`, `c9_dws_str_fissure_glimmer_door`, `c9_dws_str_inverted_spire_span`, `c9_dws_str_precursor_wayfinder_stele`
- **LA40（3 栋）**
  - `src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/`（`pack_c9_deepwell_secret_floors_and_bosses`，3 栋）：`c9_dws_str_runic_pivot_stonewall`, `c9_dws_str_stalactite_curtain_arch`, `c9_dws_str_star_refraction_plinth`

## 四、已知待收口测试基线（非阻断）

- **`tests/wp/W8-B6-06/plot-local-territory-and-blueprints.test.js`（既有失败）**：在 `9359ff7`（`LA16–LA18` 合入前）即已存在 2 条失败（`lord_manor_t1` 硬编码门洞 `303.75` 与 2 条升级线 `footprintM` 面积缩水）；合入 `LA16–LA18`（24/30 `c7_town_*`）后 7/8 条升级线存在 `T1 > T2` 或 `T2 > T3` 面积不单调（如 `lord_manor` `85.6 -> 81.8`、`granary` `115.8 -> 92.3`、`quarry` `121.7 -> 77.6`）。派发 `LA28` 剩余 6 栋 `c7_town_*` 时需明确要求 `T3 >= T2`，并在 30/30 齐备后交 Astra 评估是否按 `TerritoryUpgradeService` 统一对齐升级线尺度（或由 `plot-local` 放宽占地单调性校验）。

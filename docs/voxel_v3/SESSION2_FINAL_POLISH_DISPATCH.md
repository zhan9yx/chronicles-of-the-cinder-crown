# Session 2 最终精修与 V3.2 统一派工

**当前执行 W02、W03，收件后插入 [LA01 十席大建筑专波](SESSION2_LARGE_BUILDING_DISPATCH.md)，再继续 W04–W13。** 下表保留历史派工，LA01 与 [Skill 15](../voxel_v3_skills/15_LARGE_BUILDING_DETAIL_AND_REVIEW.md) 覆盖原大建筑并件及等待规则。W01 的两件任务资产已兑现。

原始排期 以 29a6bf7 的 100 包为基线，先同步本轮引擎、Skill 和工具。原 [31 波](ALL_WAVES_REMEDIATION_PLAN.md) 作历史对照，[校准扫描](FINAL_CALIBRATED_REMEDIATION_PLAN.md) 的 17 波只供查证。合并同包同 ID 的缺陷及新能力，按包重新分块，每席最多 12 件。工作单元是下表中的一件资产，允许同一人一次解决多项问题。全程不派分流项，不拆出第二轮升级。

## 可直接交给 Session 2

按波串行，每波同时启用 Carbon-01 至 Carbon-10。每人只领本行 ID 及末尾锁表给出的文件。共享入口在该波只归一人，混合包内的禁放 ID 仍为只读，不能借改公共工厂改变其他条目。需要跨锁修改时，主控先重排、重验，不能先写后报。不得改合约、内核、扫描器、准入器、旧测试、其他任务包和 pilot。禁止改名绕检、静默删除细节或丢失旧预算版。主控待整波验证后放行，独立工单滚动派发，不等待提交或推送。

1. **Tier 1**　按 ID 在 [扫描证据 JSON](final_calibrated_remediation_schedule.json) 查 entries 中全部 metric、threshold、skillRef、fixActionZh，优先 P0、实拍与高可见 P1。先改轮廓与结构，再测远档。去掉自然圆台，改立体叶簇与连续帆面，保留索具。修船舱比例与吃水、鲸体连续性、飞龙展翼、真实足底及转子净空。首层兑现八角轮廓，打破镜像重复，补坡脚、shellSpec、程序化内装、裸台面支撑区和真实挂点。V 为图 07 的人工加单，重铠展台与穿戴件解耦，腰胸收放，补试穿对照。纯 P2 除表内专项外不返工。
2. **Tier 2**　同一行同时完成下表能力与 [13 件实拍](SEVEN_CAT_CALIBRATION_AUDIT.md) 对应修正。无需把静态废墟强制做成运转中的机器，确属废弃的机构交轴位、锁死状态及场景证据。巨构切片作为所列宿主的可选变体，保留原 ID 的功能、尺度和接口。
3. **Tier 3**　W01 Carbon-01 独占 pack_c12_quest_bespoke_props 与 manifest。按 [任务单](QUEST_CUSTOM_ASSET_REQUESTS.json) 原样登记两件，南沟翻倒的牧车 2.6 × 1.9 × 4 m，坡地保留藏身空隙、固定残毡上缘。白隼号底舱盖 2.2 × 1.2 × 2.4 m，码头盖板与铜环共轴，保留落脚区。不得替换任务 ID 或移除 fallback。主控在临时集成树执行 eng:quest-assets，核对两件 fulfilled 和两个场景切换。新包实际落地后另核对新增量，不得硬凑回 100 包基线。
4. **禁止领单**　[全包审计](PACK_GRANULARITY_DISPOSITION_AUDIT.md) 的三整包和混合包分流 ID 均由系统处理。包括 pack_c1_weather_curtains_volumetric、pack_c7_water_cascade_weather_recipes、pack_c7_race_facial_expressions。禁止在世界放置天气雕塑、表情头像与聚落沙盘。

| 标签 | 当席交付与验证 |
|---|---|
| M | 按 [08](../voxel_v3_skills/08_MONUMENTAL_STRUCTURES_AND_LANDMARKS.md) 交宫门柱廊、双塔圣殿跨间、深井主塔与井口广场三个可走切片。共用跨间实例，三档同原点，内装独立卸载。 |
| K | 按 [09](../voxel_v3_skills/09_KINETICS_CLOTH_GLASS_AND_WATER.md) 拆 kineticParts，钟面逐面校正，活动桥交开闭，风车整周净距 ≥0.30 m。 |
| W | waterFeatures 的 surface、jet 或 cascade 对齐池沿和落点。中庭合院先剔除假水，保留三级石池。 |
| G / C | glassPanes 开洞、薄面、夜光、不投影。clothParts 指明固定边，交逆光连续性与侧风回放。禁止重复叠加已有独立玻璃。 |
| A | 按 [10](../voxel_v3_skills/10_INTERACTIVE_ARTICULATED_FURNITURE.md) 交 articulations、storageProfile 和插槽。药柜 5 × 4 斗独立开闭，试存取、离开、再进、读档。 |
| D | 按 [04](../voxel_v3_skills/04_CREATURES_FAUNA_AND_SKELETAL_RIGGING.md) 与 [11](../voxel_v3_skills/11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md) 交 motionProfile、availableActions，首领多击，飞龙四段翼，鲸五段脊柱。保留原五态，按物种选动作。 |
| Q | 首波任务条目，尺寸、动态提示、场景 ID、回退和目标包均以任务单为准。 |

## 验收与交接

每项跑 `npm run eng:v3-admission -- --entry ID --strict-v3` 和 `npm run eng:v3-scan -- --entry ID --json`。对比 LOD0/1、建筑代理、同尺度正侧背图、剖面或动作关键帧。先看 [00](../voxel_v3_skills/00_CORE_VOXEL_V3_AND_ADMISSION_STANDARD.md) 与 [运行架构](../ASSET_NEXTGEN_ARCHITECTURE_AND_PERF.md)。每波主控跑 eng:contracts、eng:packs、eng:quests、两项 strict 和运行时回归，检查冲突及整街预算。不得改阈值消警。任何残留 P0/P1 都要定位到 ID，附原因、复测与处置后再放行。终波跑全量双档扫描和 build，另附性能实测。

**仅在 Session 2 独立、干净、无其他会话改动的本地工作树执行**。不用 GUI、远程、凭据、提交或推送。开始前以 git status 核实基线。W03、06、09、12、13 结束各交一份相对固定基线的累计 ZIP，后包可单独复原，不能叠套。下例为 W03，替换 wave，包名已存在即停。包含受控文件和新文件。发现删除、越权或锁表外路径先停，附图和日志另放交付目录。

~~~sh
set -eu
export GIT_TERMINAL_PROMPT=0 GIT_PAGER=cat GIT_OPTIONAL_LOCKS=0
git --no-pager -c core.fsmonitor=false status --short --untracked-files=all
git --no-pager diff --check HEAD
git --no-pager diff --quiet --no-renames --diff-filter=D HEAD -- src/content/packs
wave=03
out="$PWD/../session2-W$wave.zip"
test ! -e "$out"
list=$(mktemp)
git --no-pager diff --name-only --no-renames HEAD -- src/content/packs > "$list"
git ls-files --others --exclude-standard -- src/content/packs >> "$list"
LC_ALL=C sort -u -o "$list" "$list"
test -s "$list"
cat "$list"
zip -q -X "$out" -@ < "$list"
unzip -tq "$out"
shasum -a 256 "$out"
~~~

把基线 HEAD、清单、校验和与异常记录一同交付。主控只在确认清单与已完成席位锁表一致后交包。复算下表时先刷新校准 JSON，再执行 `node scripts/engineering/scan-v3-remediation.mjs --all-v3 --json | node scripts/engineering/plan-v3-polish.mjs`。脚本校验每个必修 ID、排除项、人数、容量与大小写归一后的文件锁。此计划冻结于任务落地前，禁止用变更后的库覆盖执行中批次。

## 逐波席位

<!-- generated: v3-polish -->

本轮合计 **1000 件，13 波，每波 10 席**。868 件 P0/P1，338 件带升级，其中 209 件与必修重合。另有 1 件纯目检返修、2 件新任务资产。

W × 10，G × 57，C × 89，M双塔圣殿 × 1，K × 24，A × 14，M宫门 × 1，D × 192，M深井主塔 × 1。同件可叠加多项。

### W01，82 件

| Carbon | 包 | 写集 | 件数 | ID 与同次验收项 |
|---|---|---|---:|---|
| 01 | pack_c12_quest_bespoke_props | L001 | 2 | `qst_splitjaw_overturned_cart` Q、`qst_white_falcon_dry_hold` Q |
| 02 | pack_c1_buildings_civic_landmarks | L002 | 10 | `c1_civic_dawn_crown_twin_belfry_sanctuary` P0+M双塔圣殿+G+C、`c1_civic_morningstar_stepped_vault_auction_hall` P0+G、`c1_civic_adventurer_guild_grand_headquarters` P1+G+C、`c1_civic_astral_orrery_alchemical_spire` P1+G、`c1_civic_greyharbor_gantry_drydock_shipyard` P1+K、`c1_civic_three_story_banquet_grand_tavern` P1+G+C、`c5_civ_carillon_astronomic_clocktower` P1+K、`c5_civ_griffin_basin_fountain_plaza_pavilion` P1+W+C、`c5_civ_twin_turret_portcullis_gatehouse` P1+K+C、`c5_civ_vaulted_colonnade_arcade_market` P1+C |
| 03 | pack_c2_fauna_natural_wildlife | L003 | 9 | `c2_fauna_coastal_humpback_whale` P1+D、`c2_fauna_frost_woolly_mammoth` P1+D、`c2_fauna_pine_red_squirrel` P1+D、`c2_fauna_reed_mallard_duck` P1+D、`c2_fauna_speckled_farm_hen` P1+D、`c2_fauna_tree_sparrow` P1+D、`c5_fau_pond_white_goose` P1+D、`c5_fau_wetland_grey_crane` P1+D、`c2_fauna_bramble_wild_boar` D |
| 04 | pack_c6_mh_monster_ecology_parts | L004 | 8 | `c6_mhe_redscale_wyvern` P1+D、`c6_mhe_abyss_lantern_shark` P1+D、`c6_mhe_gale_crest_hawk` P1+D、`c6_mhe_goldhorn_sandwyrm` P1+D、`c6_mhe_greywing_stonebeast` P1+D、`c6_mhe_cragback_lizard` D、`c6_mhe_frosthorn_stag` D、`c6_mhe_gloomglow_medusa` D |
| 05 | pack_c6_guild_and_frontier_halls | L005 | 8 | `c6_guild_stone_windmill_gristmill` P1+K+G+C、`c6_guild_adventurer_mess_hall` P1+G+C、`c6_guild_alchemist_retort_workshop` P1+G+C、`c6_guild_appraisal_counter_hall` P1+G+C、`c6_guild_bounty_board_hall` P1+G+C、`c6_guild_caravan_customs_hall` P1+G+C、`c6_guild_cellar_brewhouse_hall` P1+G+C、`c6_guild_frontier_camp_cabin` P1+G+C |
| 06 | pack_c4_culture_greyharbor_shipyard_admiralty | L006 | 5 | `c4_gh_vessel_gilded_merchant_brigantine` P1+C、`c4_gh_bld_maritime_prize_auction_rotunda` P0+G、`c4_gh_pet_harbor_scarlet_macaw` P1+D、`c4_gh_bld_drydock_gantry_ropewalk_shed` P1、`c4_gh_furn_auctioneer_gavel_rostrum_podium` P1 |
| 07 | pack_c1_flora_instanced_botany | L007 | 9 | `c1_flora_autumn_crimson_maple_tree` P1、`c1_flora_spring_blossom_cherry_tree` P0、`c1_flora_azure_spore_parasol_fungus` P1、`c1_flora_dawn_briar_rose_bush` P1、`c1_flora_frostspine_edelweiss_tuft` P1、`c1_flora_highland_barley_sheaf_patch` P1、`c1_flora_mistfen_glow_cattail_reed` P1、`c1_flora_mithril_quartz_crystal_spire` P1、`c1_flora_moonlight_orchid_clump` P1 |
| 08 | pack_c10_desert_oasis_and_volcanic_landforms | L008 | 10 | `c10_dsv_desert_rose_gypsum_cluster` P1、`c10_dsv_ash_charred_snag_trunk` P1、`c10_dsv_camelthorn_scrub_patch` P1、`c10_dsv_cliff_draped_bramble_bush` P1、`c10_dsv_desert_tamarisk_thicket` P1、`c10_dsv_dune_columnar_cactus` P1、`c10_dsv_ember_fissure_scoria_rock` P1、`c10_dsv_fire_moss_basalt_boulder` P1、`c10_dsv_fruiting_date_palm_clump` P1、`c10_dsv_lava_cavern_collapsed_skylight` P1 |
| 09 | pack_c9_world_event_and_estate_blueprints | L009 | 10 | `c9_blp_fountain_atrium_courtyard` P0+W+G、`c9_blp_seaview_tavern_branch` P0+G+C、`c9_blp_vineyard_estate_manor` P0、`c9_blp_glasshouse_tea_parlor` P1+G、`c9_blp_lantern_gala_tavern` P1+G+C、`c9_blp_pennant_guild_exchange` P1+G+C、`c9_blp_redredged_canal_watermill` P1+K、`c9_blp_waterwheel_smithy_branch` P1+K、`c9_blp_windmill_granary_estate` P1+K+G、`c9_blp_antiquarian_tome_branch` P1 |
| 10 | pack_c1_furnishings_interior_fixtures | L010 | 11 | `c1_furn_apothecary_herb_drawer_cabinet` P1+A、`c5_furn_navigator_octagonal_globe_chart_chest` P1+A、`c1_furn_clockwork_alchemical_workbench` P1、`c1_furn_dwarven_bellows_forge_anvil` P1、`c1_furn_embroidered_companion_pet_bed` P1、`c1_furn_ironwood_riveted_bar_counter` P1、`c1_furn_morningstar_canopy_four_poster_bed` P1、`c1_furn_oak_abacus_shop_counter` P1、`c1_furn_pine_traveler_bunk_bed` P1、`c1_furn_tiered_curio_display_shelf` P1、`c1_furn_trestle_feast_dining_table` P1 |

### W02，71 件

| Carbon | 包 | 写集 | 件数 | ID 与同次验收项 |
|---|---|---|---:|---|
| 01 | pack_c6_mh_monster_forged_gear | L011 | 1 | `c6_mhg_arm_magmacore_heavy_plate` V |
| 02 | pack_c7_mh_apex_monsters_and_gear | L012 | 9 | `c7_apex_goldplate_scorpking` D、`c7_apex_frostwing_icedrake` P0+D、`c7_apex_ashplume_firebird` P1+D、`c7_apex_blacksteel_taildrake` P1+D、`c7_apex_crystalcluster_blinddrake` P1+D、`c7_apex_icecrown_mammoth` P1+D、`c7_apex_ironbeak_hammershark` P1+D、`c7_apex_riptide_seawyrm` P1+D、`c7_apex_gear_avalanche_sabertooth` P1 |
| 03 | pack_c8_seasonal_festivals_and_fairs | L013 | 10 | `c8_fest_summer_iced_fruit_stall` P1+C、`c8_fest_winter_solstice_pavilion` P0+C、`c8_fest_spring_flower_basket_stall` P1+C、`c8_fest_spring_tea_tasting_stall` P1+C、`c8_fest_autumn_archery_hoop_stall` P1、`c8_fest_autumn_new_cask_tapping_bar` P1、`c8_fest_autumn_tasting_banquet_table` P1、`c8_fest_spring_outing_swing` P1、`c8_fest_summer_mask_bazaar_stall` P1、`c8_fest_winter_hot_porridge_shed` P1 |
| 04 | pack_c1_labyrinth_structures_enclaves | L014 | 6 | `c1_lab_aquifer_crystal_survey_shelter` P0、`c1_lab_karst_river_stonewheel_watermill` P1+K、`c1_lab_dwarven_runic_ward_stone_lodge` P1、`c1_lab_enclave_deep_forge_rail_outpost` P1、`c1_lab_enclave_shadow_caravan_delver_camp` P1、`c1_lab_enclave_sporelight_myconid_wharf` P1 |
| 05 | pack_c1_premises_leasable_blueprints | L015 | 9 | `c1_prem_astral_vellum_scriptorium_shop` P0、`c1_prem_royal_road_coaching_inn_yard` P0+G、`c1_prem_vineyard_cellar_suburban_manor` P0、`c1_prem_canal_hearth_two_story_tavern` P1+G+C、`c1_prem_emeraldbough_silk_florist_pavilion` P1+C、`c1_prem_bridgehead_stone_general_shop` P1、`c1_prem_copperanvil_blast_smithy_workshop` P1、`c1_prem_greyharbor_teak_fish_warehouse` P1、`c1_prem_ironthorn_fur_armory_trading_hall` P1 |
| 06 | pack_c1_buildings_rural_massing | L016 | 10 | `c1_rural_emeraldbough_apiary_curved_lodge` P0、`c1_rural_creek_sawmill_lean_to_workshop` P1+G、`c1_rural_windmill_granary_l_farmstead` P1+K+G、`c5_rur_waterwheel_grain_mill` P1+K、`c1_rural_copperanvil_kiln_t_stonehouse` P1、`c1_rural_crossroad_jettied_waystation_inn` P1、`c1_rural_greyharbor_saltpan_fisher_cot` P1、`c1_rural_ironthorn_larch_snowroof_cabin` P1、`c1_rural_mistfen_reed_herb_drying_yard` P1、`c1_rural_orchard_cider_courtyard_homestead` P1 |
| 07 | pack_c1_subterranean_six_strata | L017 | 6 | `c1_sub_s2_glowworm_curtain_grotto` P0、`c1_sub_s1_sunlit_sinkhole_meadow` P1、`c1_sub_s5_frozen_crystal_aquifer_vault` P1、`c1_sub_s5_rime_stalagmite_echo_hall` P1、`c1_sub_s6_magma_abyss_basalt_crucible` P1、`c1_sub_s6_obsidian_vent_arch_rift` P1 |
| 08 | pack_c10_temperate_and_birch_forests | L018 | 8 | `c10_bir_crimson_five_lobe_maple` P0、`c10_bir_tiered_canopy_ancient_oak` P0、`c10_bir_vine_draped_ancient_elm` P0、`c10_bir_waterside_weeping_willow` P0、`c10_bir_amber_barberry_thicket` P1、`c10_bir_bluebell_meadow_tuft` P1、`c10_bir_broadleaf_wood_fern_clump` P1、`c10_bir_buttress_giant_whitebirch` P1 |
| 09 | pack_c3_culture_concord_emerald_bough | L019 | 8 | `c3_eb_bld_canopy_herb_tea_house` P0、`c3_eb_bld_heartwood_moonwell_pavilion` P1+C、`c3_eb_fauna_silver_crest_songbird` P1+D、`c3_eb_furn_moonstone_lotus_hanging_lamp` P1、`c3_eb_furn_vine_inlaid_silk_display_rack` P1、`c3_eb_garment_silverleaf_evening_mantle` P1、`c3_eb_inst_elderwood_pan_flute` P1、`c3_eb_wep_moonbeam_twin_leafblade` P1 |
| 10 | pack_c3_culture_greyharbor_south | L020 | 4 | `c3_gh_bld_shiprib_cantilever_sailor_inn` P0、`c3_gh_vessel_spice_clipper_schooner` P1+C、`c3_gh_bld_coral_arcade_customs_house` P1、`c3_gh_furn_mahogany_sextant_chart_table` P1 |

### W03，73 件（交 ZIP）

| Carbon | 包 | 写集 | 件数 | ID 与同次验收项 |
|---|---|---|---:|---|
| 01 | pack_c3_culture_marches_ironthorn | L021 | 6 | `c3_it_bld_smoked_larch_pelt_storehouse` P0、`c3_it_bld_crenellated_signal_watchhouse` P1、`c3_it_furn_ironbound_pine_feast_bench_table` P1、`c3_it_furn_wolfpelt_bunk_alcove_bed` P1、`c3_it_inst_antler_bowed_tagelharpa` P1、`c3_it_wep_blackiron_bearded_halberd` P1 |
| 02 | pack_c3_culture_kingdom_morningstar | L022 | 6 | `c3_ms_bld_abbey_meadery_cloister` P0、`c3_ms_bld_griffin_chancery_manor` P1+G、`c3_ms_furn_royal_seal_oak_high_desk` P1、`c3_ms_garment_griffin_coronet_circlet` P1、`c3_ms_inst_abbey_chime_psaltery` P1、`c3_ms_wep_sunblade_ceremonial_claymore` P1 |
| 03 | pack_c3_culture_pelagic_eight_isles | L023 | 7 | `c3_pi_bld_palm_thatch_pearl_diver_lodge` P0、`c3_pi_vessel_outrigger_crabclaw_proa` P1+C、`c3_pi_bld_obsidian_coral_navigator_shrine` P1、`c3_pi_furn_driftwood_pearl_barter_counter` P1、`c3_pi_furn_woven_rattan_hammock_daybed` P1、`c3_pi_inst_koa_wood_four_string_ukulele` P1、`c3_pi_wep_obsidian_tooth_shark_paddle_club` P1 |
| 04 | pack_c4_culture_clockwork_grand_orrery_foundry | L024 | 6 | `c4_cw_bld_grand_brass_orrery_rotunda` P0、`c4_cw_furn_pedal_gear_precision_lathe` P1、`c4_cw_inst_handcrank_hurdy_gurdy_lute` P1、`c4_cw_prem_chronometer_lens_tinker_shop` P1、`c4_cw_wep_telescopic_surveyor_halberd_rod` P1、`c4_cw_furn_punchcard_catalog_filing_chest` A |
| 05 | pack_c4_culture_emerald_bough_starlight_sanctum | L025 | 6 | `c4_eb_furn_moss_canopy_cradle_daybed` P0、`c4_eb_prem_moonpetal_perfumery_boutique` P0、`c4_eb_bld_silverloom_brocade_atelier` P1、`c4_eb_furn_heartwood_jacquard_silk_loom` P1、`c4_eb_inst_moonwillow_curved_lyre_harp` P1、`c4_eb_wep_yew_heart_recurve_longbow` P1 |
| 06 | pack_c4_culture_pelagic_coral_sanctuary_regatta | L026 | 6 | `c4_pi_bld_canoehouse_outrigger_boathall` P0、`c4_pi_vessel_twin_hull_voyaging_catamaran` P1+C、`c4_pi_bld_basalt_tidal_pearl_workshop` P1、`c4_pi_furn_mother_of_pearl_inlay_bench` P1、`c4_pi_inst_sharkskin_pahu_festival_drum` P1、`c4_pi_wep_coral_pronged_reef_trident` P1 |
| 07 | pack_c4_culture_steppe_naadam_caravan_bazaar | L027 | 6 | `c4_sk_bld_caravan_camel_wool_exchange` P0、`c4_sk_furn_argal_iron_tea_hearth_brazier` P1、`c4_sk_furn_embroidered_felt_wall_divan` P1、`c4_sk_inst_carved_stallion_morin_khuur` P1、`c4_sk_prem_feltweaver_saddle_yurt_shop` P1、`c4_sk_wep_horn_sinew_steppe_composite_bow` P1 |
| 08 | pack_c6_isekai_slow_life_homestead | L028 | 11 | `c6_home_glass_greenhouse` P0、`c6_home_wisteria_grape_trellis` P0、`c6_home_beeswax_candle_bench` P1、`c6_home_carpenter_planing_bench` P1、`c6_home_copper_alembic_still` P1、`c6_home_courtyard_wood_swing` P1、`c6_home_herb_drying_rack` P1、`c6_home_herb_wood_planter` P1、`c6_home_hide_stretching_frame` P1、`c6_home_indigo_dye_stone_vat` P1、`c6_home_lakeside_fishing_dock` P1 |
| 09 | pack_c6_homeland_spawns_villages | L029 | 11 | `c6_homeland_orc_hide_yurt_lodge` P0、`c6_homeland_dwarf_ore_market_stall` P1+C、`c6_homeland_human_wheat_market_pavilion` P1+C、`c6_homeland_demon_crystal_sundry_stall` P1、`c6_homeland_demon_ravine_watchpost` P1、`c6_homeland_demon_slate_cottage` P1、`c6_homeland_dragon_basalt_dwelling` P1、`c6_homeland_dragon_magma_forge_shed` P1、`c6_homeland_dragon_obsidian_ware_stall` P1、`c6_homeland_dwarf_copperfurnace_smithy` P1、`c6_homeland_dwarf_greystone_house` P1 |
| 10 | pack_c7_homeland_micro_villages_b | L030 | 8 | `c7_homeb_drow_fungal_stonehouse` P0、`c7_homeb_drow_glowcap_waypavilion` P0+C、`c7_homeb_drow_silk_weaving_shed` P0+C、`c7_homeb_tiefling_cinder_spice_tavern` P0+G+C、`c7_homeb_lizardfolk_stilted_reed_lodge` P1+C、`c7_homeb_tiefling_darkiron_spire_house` P1+G、`c7_homeb_catfolk_canopy_walkway_house` P1、`c7_homeb_catfolk_rattan_fish_terrace` P1 |

### W04，97 件

| Carbon | 包 | 写集 | 件数 | ID 与同次验收项 |
|---|---|---|---:|---|
| 01 | pack_c7_territory_town_building_kits | L031 | 10 | `c7_town_guild_t3` P0+G+C、`c7_town_lord_manor_t3` P0、`c7_town_market_arcade_t3` P0+C、`c7_town_tavern_t3` P0+G+C、`c7_town_civic_well_pavilion` P1+C、`c7_town_defense_barbican_t2` P1+C、`c7_town_guild_t1` P1+G+C、`c7_town_guild_t2` P1+G+C、`c7_town_market_depot_t2` P1+C、`c7_town_market_stalls_t1` P1+C |
| 02 | pack_c8_interior_shops_and_guild_rooms | L032 | 9 | `c8_shop_brocade_tailor_atelier` P0、`c8_shop_heavy_armor_fitting_hall` P0、`c8_shop_irongrate_exchange_house` P0、`c8_shop_chord_lute_atelier` P1、`c8_shop_furn_armor_fitting_stand` P1、`c8_shop_furn_blade_test_dummy` P1、`c8_shop_furn_bounty_payout_wicket` P1、`c8_shop_furn_bullion_assay_table` P1、`c8_shop_furn_bullion_grate_counter` P1 |
| 03 | pack_c9_grand_capital_core_plazas | L033 | 12 | `c9_cap_dc_sun_crown_chancery` P0+G、`c9_cap_dc_sundial_obelisk_fountain` P1+W、`c9_cap_iv_brass_gear_clocktower` P1+K、`c9_cap_iv_waterwheel_furnace_arch` P1+K、`c9_cap_wb_living_bough_gatehouse` P1+C、`c9_cap_wb_rootwoven_council_spire` P1+G、`c9_cap_wb_silvermirror_moon_pavilion` P1+C、`c9_cap_dc_belfry_tapestry_atelier` P1、`c9_cap_dc_knights_concord_keep` P1、`c9_cap_dc_twin_arch_rivergate` P1、`c9_cap_dc_vaulted_grain_arcade` P1、`c9_cap_fg_basalt_muster_platform` P1 |
| 04 | pack_c9_deepwell_secret_floors_and_bosses | L034 | 10 | `c9_dws_enc_abyss_echo_organ_chapel` P0、`c9_dws_enc_alchemist_hermetic_cellar` P0、`c9_dws_enc_geode_scriptorium_vault` P0、`c9_dws_mon_blind_echo_giantbat` P1+D、`c9_dws_mon_thunder_magstorm_ray` P1+D、`c9_dws_str_counterweight_secret_lift` P1+K、`c9_dws_str_darkriver_siphon_sluice` P1+W、`c9_dws_enc_blind_smith_forgehut` P1、`c9_dws_enc_cliffwall_cantilever_lodge` P1、`c9_dws_enc_darkriver_skiff_wharfhouse` P1 |
| 05 | pack_c9_grand_freeport_landmarks | L035 | 12 | `c9_fpt_octagonal_auction_hall` P0+G、`c9_fpt_deepwell_collar_plaza` P1+M深井主塔+G、`c9_fpt_estate_portal_pavilion` P1+C、`c9_fpt_freeport_land_chancery` P1+G、`c9_fpt_realms_compass_fountain` P1+W、`c9_fpt_seafront_grand_tavern` P1+G+C、`c9_fpt_skylit_market_arcade` P1+C、`c9_fpt_waterwheel_master_smithy` P1+K、`c9_fpt_airship_mooring_bridge` P1、`c9_fpt_blueprint_model_wharf` P1、`c9_fpt_bounty_recruit_atrium` P1、`c9_fpt_breakwater_angling_pier` P1 |
| 06 | pack_c1_settlement_layouts_landmarks | L036 | 6 | `c1_settle_landmark_roadside_wayfarer_pavilion` P1+C、`c1_settle_landmark_stepped_plaza_fountain_obelisk` P1+W、`c1_settle_landmark_twin_tower_barbican_gatehouse` P1+M宫门+G+C、`c1_settle_landmark_deepwater_timber_jetty` P1、`c1_settle_landmark_octagonal_coastal_lighthouse` P1、`c1_settle_landmark_three_arch_stone_bridge` P1 |
| 07 | pack_c10_ambient_wildlife_and_critters | L037 | 8 | `c10_amb_cliff_grey_rockdove` P1+D、`c10_amb_eave_house_swallows` P1+D、`c10_amb_gobi_longleg_jerboa` P1+D、`c10_amb_hollow_woodpecker` P1+D、`c10_amb_nightwood_longear_bat` P1+D、`c10_amb_plaza_white_doves` P1+D、`c10_amb_reed_green_mallard` P1+D、`c10_amb_reef_white_seagull` P1+D |
| 08 | pack_c10_farmlands_pastures_and_fences | L038 | 8 | `c10_frm_timber_water_windmill` P1+K、`c10_frm_birch_wattle_hurdle` P1、`c10_frm_fieldside_waterjar_stand` P1、`c10_frm_golden_wheat_plot` P1、`c10_frm_split_firewood_stack` P1、`c10_frm_stone_roller_thresh_yard` P1、`c10_frm_thatched_beehive_rack` P1、`c10_frm_tool_thatch_shed` P1 |
| 09 | pack_c10_ancient_ruins_and_shrines | L039 | 10 | `c10_run_moss_roof_prayer_pavilion` P1+C、`c10_run_rusted_winch_gatehouse` P1+K+C、`c10_run_castle_turret_ruin` P1、`c10_run_dwarven_furnace_ruin` P1、`c10_run_half_collapsed_cloister` P1、`c10_run_pearl_diver_shell_shrine` P1、`c10_run_summit_brass_observatory` P1、`c10_run_sunken_stairwell_mouth` P1、`c10_run_vine_broken_belfry` P1、`c10_run_weathered_saint_statue` P1 |
| 10 | pack_c11_mh_ecosystem_mid_tier_beasts | L040 | 12 | `c11_mhb_mon_blind_hookclaw_olm` P1+D、`c11_mhb_mon_ironplume_strike_eagle` P1+D、`c11_mhb_mon_redrock_ramhorn_drake` P1+D、`c11_mhb_mon_snowpeak_hooktalon_vulture` P1+D、`c11_mhb_mon_thermgale_wingsand_ray` P1+D、`c11_mhb_mon_windblade_horned_drake` P1+D、`c11_mhb_trk_rollrock_slag_roost` P1、`c11_mhb_trk_strike_eagle_cliffeyrie` P1、`c11_mhb_mon_ashthroat_firejet_salamander` D、`c11_mhb_mon_biolume_venomsilk_spider` D、`c11_mhb_mon_chillcrest_white_ape` D、`c11_mhb_mon_coral_thornback_turtle` D |

### W05，65 件

| Carbon | 包 | 写集 | 件数 | ID 与同次验收项 |
|---|---|---|---:|---|
| 01 | pack_c10_ambient_wildlife_and_critters | L037 | 8 | `c10_amb_ridge_tree_sparrows` P1+D、`c10_amb_riverbend_white_goose` P1+D、`c10_amb_shoal_white_egret` P1+D、`c10_amb_slope_little_marmot` P1+D、`c10_amb_snowfield_ptarmigan` P1+D、`c10_amb_stream_red_koi` P1+D、`c10_amb_tundra_snowy_owl` P1+D、`c10_amb_woodland_pheasant` P1+D |
| 02 | pack_c11_carriages_ships_and_airships | L041 | 8 | `c11_veh_catamaran_coral_fishingboat` P1+C、`c11_veh_greysail_brigantine_clipper` P1+C、`c11_veh_lighthouse_patrol_cutter` P1+C、`c11_veh_northland_keel_longship` P1+C、`c11_veh_oceangoing_threemast_galleon` P1+C、`c11_veh_steam_paddlewheel_riverboat` P1+K、`c11_veh_canopied_blackawn_ferry` P1、`c11_veh_deepwater_salvage_winchship` P1 |
| 03 | pack_c2_monsters_isekai_ecology | L042 | 7 | `c2_mon_aquifer_frostjaw_sea_serpent` P1+D、`c2_mon_boss_cinder_crown_chimera_lord` P1+D、`c2_mon_boss_frostspine_ironclad_behemoth` P1+D、`c2_mon_crimson_miasma_carrion_roc` P1+D、`c2_mon_golden_belfry_gargoyle_sentry` P1+D、`c2_mon_petrifying_crest_cockatrice` P1+D、`c2_mon_boss_karst_abyss_hydra_matriarch` D |
| 04 | pack_c2_pets_companions | L043 | 4 | `c2_pet_royal_homing_dove` P1+D、`c2_pet_steppe_redtail_falcon` P1+D、`c5_pet_carrier_homing_pigeon` P1+D、`c5_pet_perch_crested_parakeet` P1+D |
| 05 | pack_c2_maritime_vessels_islands | L044 | 6 | `c2_sea_vessel_copperanvil_paddlewheel_ironclad` P1+K、`c2_sea_vessel_emeraldbough_heartwood_trimaran` P1+C、`c2_sea_vessel_greyharbor_lateen_caravel` P1+C、`c2_sea_vessel_ironthorn_icebreaker_longship` P1+C、`c2_sea_vessel_morningstar_royal_square_brig` P1+C、`c2_sea_vessel_river_twin_oar_skiff` P1 |
| 06 | pack_c3_culture_steppe_nomad_khanate | L045 | 6 | `c3_sk_bld_golden_horn_council_pavilion` P1+C、`c3_sk_bld_falconer_relay_horse_station` P1、`c3_sk_furn_madder_carpet_low_feast_table` P1、`c3_sk_inst_steppe_two_string_tobshuur` P1、`c3_sk_wep_turkic_inlaid_cavalry_sabre` P1、`c3_sk_furn_carved_eagle_falcon_perch_chest` A |
| 07 | pack_c4_culture_mistfen_spore_alchemists_market | L046 | 6 | `c4_mf_furn_hundred_herb_drawer_cabinet` P1+A、`c4_mf_furn_copper_gourd_alembic_still` P1、`c4_mf_inst_mist_bamboo_tube_zither` P1、`c4_mf_prem_alembic_elixir_apothecarion` P1、`c4_mf_vessel_poled_bamboo_apothecary_raft` P1、`c4_mf_wep_jade_pestle_censer_wand` P1 |
| 08 | pack_c4_culture_morningstar_harvest_tourney | L047 | 5 | `c4_ms_bld_royal_jousting_grandstand_pavilion` P1+C、`c4_ms_furn_heraldic_lance_armor_rack` P1、`c4_ms_inst_royal_herald_banner_trumpet` P1、`c4_ms_prem_sunwheat_bakery_teahouse` P1、`c4_ms_wep_blunted_coronet_tourney_lance` P1 |
| 09 | pack_c6_guild_and_frontier_halls | L005 | 8 | `c6_guild_herb_kiln_drying_house` P1+G+C、`c6_guild_homestead_timber_granary` P1+G+C、`c6_guild_hotspring_bathhouse_inn` P1+W+G+C、`c6_guild_loom_indigo_dyeworks` P1+G+C、`c6_guild_lord_council_chamber` P1+G+C、`c6_guild_mercenary_drill_hall` P1+G+C、`c6_guild_river_wharf_depot` P1+G+C、`c6_guild_stabled_waystation_inn` P1+G+C |
| 10 | pack_c6_labyrinth_floors_and_ff_crystals | L048 | 7 | `c6_lab_portcullis_lift_gate` P1+K、`c6_lab_boss_bronze_gate` P1、`c6_lab_campfire_supply_niche` P1、`c6_lab_magma_ironbridge_stratum` P1、`c6_lab_relief_vault_corridor` P1、`c6_lab_resonance_sub_cluster` P1、`c6_lab_safehouse_ward_stele` P1 |

### W06，81 件（交 ZIP）

| Carbon | 包 | 写集 | 件数 | ID 与同次验收项 |
|---|---|---|---:|---|
| 01 | pack_c6_wow_mounts_caravans_companions | L049 | 4 | `c6_mnt_ash_feather_wood_owl` P1+D、`c6_mnt_magma_saddle_drake` P1+D、`c6_mnt_stormfeather_hippogriff` P1+D、`c6_mnt_strider_featherbeast` P1+D |
| 02 | pack_c7_deepwell_biomes_and_living_npcs | L050 | 7 | `c7_dw_camp_outpost_pavilion` P1+C、`c7_dw_camp_adit_supply_hearth` P1、`c7_dw_camp_cliff_lee_shelter` P1、`c7_dw_camp_dark_river_boatyard` P1、`c7_dw_camp_glowmoss_apothecary` P1、`c7_dw_camp_winch_cage_station` P1、`c7_dw_maglev_shattered_crag_vale` P1 |
| 03 | pack_c7_seasonal_crops_orchards_fish | L051 | 10 | `c7_life_blind_cave_whitefish` P1+D、`c7_life_blueback_mackerel` P1+D、`c7_life_broadback_black_carp` P1+D、`c7_life_coldspring_taimen` P1+D、`c7_life_goldfin_sea_bream` P1+D、`c7_life_goldwhisker_river_carp` P1+D、`c7_life_largemouth_black_bass` P1+D、`c7_life_longwhisker_catfish` P1+D、`c7_life_mottled_swimming_crab` P1+D、`c7_life_redspot_brook_trout` P1+D |
| 04 | pack_c7_territory_town_building_kits | L031 | 10 | `c7_town_tavern_t1` P1+G+C、`c7_town_tavern_t2` P1+G+C、`c7_town_defense_beacontower_t2` P1、`c7_town_defense_palisade_t1` P1、`c7_town_defense_stonewall_t2` P1、`c7_town_defense_watchtower_t1` P1、`c7_town_defense_woodgate_t1` P1、`c7_town_granary_t1` P1、`c7_town_granary_t2` P1、`c7_town_granary_t3` P1 |
| 05 | pack_c8_deepwell_boss_arenas_and_relics | L052 | 6 | `c8_dwb_mech_cable_drawbridge_pier` P1+K、`c8_dwb_mech_centennial_throne_dais` P1、`c8_dwb_mech_hydro_floodgate_arch` P1、`c8_dwb_mech_miasma_exhaust_sluice` P1、`c8_dwb_mech_quake_rockfall_pillar` P1、`c8_dwb_mech_umbral_shutter_screen` P1 |
| 06 | pack_c8_mh_subspecies_and_endgame_gear | L053 | 9 | `c8_end_abyssjaw_lanternwhale` P1+D、`c8_end_galewing_dunefish` P1+D、`c8_end_rimefeather_nightstrigid` P1+D、`c8_end_silvercrest_galehawk` P1+D、`c8_end_starfall_prismdrake` P1+D、`c8_end_storm_azurewyvern` P1+D、`c8_end_venomfog_plumeserpent` P1+D、`c8_end_gear_blackmire_polyboa` P1、`c8_end_gear_frostbone_archmammoth` P1 |
| 07 | pack_c8_ranch_livestock_pets_and_coops | L054 | 8 | `c8_rnch_carrier_grey_homing_pigeon` P1+D、`c8_rnch_jade_plume_herald_finch` P1+D、`c8_rnch_mallard_puddle_duck` P1+D、`c8_rnch_nocturnal_glider_squirrel` P1+D、`c8_rnch_red_comb_barred_hen` P1+D、`c8_rnch_white_plume_grey_goose` P1+D、`c8_rnch_whitecrest_sun_cockatoo` P1+D、`c8_rnch_multi_box_cedar_apiary` P1 |
| 08 | pack_c8_living_town_streets_and_squares | L055 | 9 | `c8_str_fishmarket_boardwalk` P1+C、`c8_str_fountain_plaza` P1+W、`c8_str_bell_drum_platform` P1、`c8_str_coach_relay_post` P1、`c8_str_cobbler_tinker_rig` P1、`c8_str_dawn_veggie_stalls` P1、`c8_str_eave_dovecote_stand` P1、`c8_str_gate_bulletin_kiosk` P1、`c8_str_livestock_trade_pen` P1 |
| 09 | pack_c8_warfront_and_calamity_setpieces | L056 | 12 | `c8_war_calamity_observatory_pavilion` P1+C、`c8_war_field_triage_pavilion` P1+C、`c8_war_alarm_bronze_belfry` P1、`c8_war_beacon_signal_tower` P1、`c8_war_donation_supply_depot` P1、`c8_war_frontline_command_camp` P1、`c8_war_leyline_stabilizer_anchor` P1、`c8_war_patrol_watch_post` P1、`c8_war_porridge_cauldron_shed` P1、`c8_war_postwar_repair_scaffolding` P1、`c8_war_refugee_relief_shelter` P1、`c8_war_temporary_timber_pontoon` P1 |
| 10 | pack_c9_rare_color_morph_companions | L057 | 6 | `c9_pet_amber_glider_beast` P1+D、`c9_pet_crystalwing_rock_gecko` P1+D、`c9_pet_goldcrest_dawn_finch` P1+D、`c9_pet_jadeplume_chickadee` P1+D、`c9_pet_nightglow_gold_owl` P1+D、`c9_pet_redplume_swift_strider` P1+D |

### W07，77 件

| Carbon | 包 | 写集 | 件数 | ID 与同次验收项 |
|---|---|---|---:|---|
| 01 | pack_c7_seasonal_crops_orchards_fish | L058 | 9 | `c7_life_silverbelly_sea_bass` P1+D、`c7_life_silverscale_minnow` P1+D、`c7_life_yellowbelly_pond_loach` P1+D、`c7_life_crevice_glow_mushroom` P1、`c7_life_crisp_red_apple_tree` P1、`c7_life_early_sweet_cherry_tree` P1、`c7_life_glen_nectar_tree` P1、`c7_life_golden_honey_pear_tree` P1、`c7_life_honey_peach_tree` P1 |
| 02 | pack_c1_biomes_surface_wonders | L059 | 6 | `c1_biome_clockwork_ruststone_aqueduct_gorge` P1、`c1_biome_copperanvil_basalt_fumarole` P1、`c1_biome_greyharbor_tidal_coral_arch` P1、`c1_biome_highland_heather_tor_moor` P1、`c5_bio_travertine_tiered_spring_seep` P1、`c1_biome_autumn_pothole_cascade_gorge` W |
| 03 | pack_c1_buildings_civic_landmarks | L002 | 10 | `c1_civic_brocade_silk_couture_atelier` P1、`c1_civic_copperanvil_blast_mint_armory` P1、`c1_civic_emeraldbough_conservatory_herbarium` P1、`c1_civic_ironthorn_bastion_magistrate_ward` P1、`c1_civic_master_luthier_music_conservatory` P1、`c1_civic_royal_coaching_exchange_stables` P1、`c5_civ_bridgehead_customs_guardhouse` P1、`c5_civ_copper_eave_municipal_bulletin_kiosk` P1、`c5_civ_masonry_sewer_sluice_gate_vault` P1、`c5_civ_wrought_iron_merchant_sign_archway` P1 |
| 04 | pack_c1_flora_instanced_botany | L007 | 9 | `c1_flora_summer_canopy_white_oak` P1、`c1_flora_winter_snowladen_larch` P1、`c5_flr_autumn_crimson_maple_tree` P1、`c5_flr_golden_ginkgo_fan_canopy` P1、`c5_flr_mossy_buttress_ancient_stump` P1、`c5_flr_pond_lotus_leaf_bloom_patch` P1、`c5_flr_spring_blossom_cherry_tree` P1、`c5_flr_streamside_cattail_reed_bed` P1、`c5_flr_winter_rime_snow_spruce` P1 |
| 05 | pack_c1_labyrinth_structures_enclaves | L014 | 6 | `c1_lab_enclave_sunken_crown_cistern_ward` P1、`c1_lab_golden_country_hearth_farmhouse` P1、`c1_lab_monster_chef_ironpot_safehouse` P1、`c1_lab_obsidian_geothermal_forge_hut` P1、`c1_lab_orcish_subterranean_granary_cabin` P1、`c1_lab_sunken_stone_timber_cottage` P1 |
| 06 | pack_c1_premises_leasable_blueprints | L015 | 9 | `c1_prem_karst_wharf_subterranean_post` P1、`c1_prem_mistfen_skylight_apothecary_lab` P1、`c1_prem_sunmeadow_walled_courtyard_cottage` P1、`c5_prem_antiquarian_vellum_bookshop` P1、`c5_prem_brass_pendulum_clockmaker_shop` P1、`c5_prem_emerald_retort_alchemy_apothecarion` P1、`c5_prem_golden_crust_brick_oven_bakery` P1、`c5_prem_indigo_loom_silk_dyeworks` P1、`c5_prem_sunlit_bay_florist_conservatory` P1 |
| 07 | pack_c1_buildings_rural_massing | L016 | 10 | `c1_rural_ruined_watchpost_charred_cottage` P1、`c1_rural_shanty_thatch_lean_to_hovel` P1、`c1_rural_steppe_birch_felt_relay_corral` P1、`c5_rur_beekeeper_lavender_apiary_cottage` P1、`c5_rur_carpenter_sawhorse_joinery` P1、`c5_rur_forester_antler_trophy_cabin` P1、`c5_rur_hillside_shepherd_stonecroft` P1、`c5_rur_lakeside_angler_net_boathouse` P1、`c5_rur_orchard_cider_press_barn` P1、`c5_rur_stilted_timber_granary` P1 |
| 08 | pack_c10_alpine_snow_and_highland_flora | L060 | 7 | `c10_alp_cliff_welcome_pine` P1、`c10_alp_crevice_snow_lotus` P1、`c10_alp_crow_perch_weathered_crag` P1、`c10_alp_heavy_snow_tower_fir` P1、`c10_alp_hoarfrost_jade_white_pine` P1、`c10_alp_icicle_draped_pillar` P1、`c10_alp_icicle_snag_old_fir` P1 |
| 09 | pack_c10_temperate_and_birch_forests | L018 | 8 | `c10_bir_creekbank_sweetflag_clump` P1、`c10_bir_fiddlehead_plume_fern` P1、`c10_bir_forest_floor_moss_boulder` P1、`c10_bir_fruited_wild_cherry_tree` P1、`c10_bir_fungi_rotting_wood_stump` P1、`c10_bir_golden_autumn_sugar_maple` P1、`c10_bir_ivy_wrapped_tree_stump` P1、`c10_bir_leaf_litter_seedpod_mat` P1 |
| 10 | pack_c10_coastal_saltmarsh_and_reefs | L061 | 3 | `c10_cst_bamboo_crabpot_stack` P1、`c10_cst_windbent_coastal_palm` P1、`c10_cst_brine_lift_windwheel` K |

### W08，73 件

| Carbon | 包 | 写集 | 件数 | ID 与同次验收项 |
|---|---|---|---:|---|
| 01 | pack_c10_alpine_snow_and_highland_flora | L062 | 7 | `c10_alp_ridge_lightning_pine` P1、`c10_alp_rime_silver_spruce` P1、`c10_alp_snowcap_ironthorn_cypress` P1、`c10_alp_snowclad_granite_megalith` P1、`c10_alp_twin_trunk_black_pine` P1、`c10_alp_wind_twisted_ermans_birch` P1、`c10_alp_windbent_slant_larch` P1 |
| 02 | pack_c10_temperate_and_birch_forests | L018 | 8 | `c10_bir_marigold_dandelion_tuft` P1、`c10_bir_mossy_old_beech_tree` P1、`c10_bir_mottled_saxifrage_rosette` P1、`c10_bir_purple_elderberry_thicket` P1、`c10_bir_red_twig_dogwood_shrub` P1、`c10_bir_towering_silver_poplar` P1、`c10_bir_viburnum_white_bloom_shrub` P1、`c10_bir_woodshade_honeysuckle_bush` P1 |
| 03 | pack_c10_desert_oasis_and_volcanic_landforms | L008 | 9 | `c10_dsv_layered_sandstone_hoodoo` P1、`c10_dsv_obsidian_blade_cluster` P1、`c10_dsv_ochre_stepped_mesa_rock` P1、`c10_dsv_red_earth_white_thorn` P1、`c10_dsv_redrock_natural_arch` P1、`c10_dsv_redrock_slot_skyline` P1、`c10_dsv_rust_banded_strata_wall` P1、`c10_dsv_twisted_golden_poplar` P1、`c10_dsv_weathered_sandstone_butte` P1 |
| 04 | pack_c10_roads_bridges_and_waystations | L063 | 3 | `c10_rdw_peddler_awning_pack_stall` P1、`c10_rdw_highway_relay_pavilion` C、`c10_rdw_stream_timber_waterwheel` K |
| 05 | pack_c10_underdark_fungi_and_crystals | L064 | 8 | `c10_udk_cryst_amber_resin_outcrop` P1、`c10_udk_cryst_amethyst_slant_cluster` P1、`c10_udk_cryst_magnetite_dark_spire` P1、`c10_udk_fungi_azure_moss_carpet` P1、`c10_udk_fungi_mycelium_root_rock` P1、`c10_udk_fungi_spiral_goldvein_shroom` P1、`c10_udk_fungi_twin_violet_cap_tree` P1、`c10_udk_ruin_cliff_plank_catwalk` P1 |
| 06 | pack_c10_urban_streets_lanterns_and_clutter | L065 | 8 | `c10_urb_bamboo_redfruit_stand` P1、`c10_urb_bamboo_shade_canopy` P1、`c10_urb_bootblack_footrest` P1、`c10_urb_clayjar_pickle_counter` P1、`c10_urb_cloth_bolt_upright_rack` P1、`c10_urb_cobbler_repair_kitbox` P1、`c10_urb_leaning_wall_ladder` P1、`c10_urb_octagonal_water_basin` P1 |
| 07 | pack_c11_music_arts_and_collectibles | L066 | 8 | `c11_col_birch_carved_panpipes` P1、`c11_col_brass_celestial_armillary` P1、`c11_col_bronze_chime_bellrack` P1、`c11_col_clockwork_hurdy_gurdy` P1、`c11_col_crown_reed_portative` P1、`c11_col_darkcrystal_string_harp` P1、`c11_col_dualsand_hourglass_timer` P1、`c11_col_dwarf_brass_basshorn` P1 |
| 08 | pack_c11_artisan_workshops_and_machines | L067 | 10 | `c11_mch_alchemy_copper_still_tower` P1、`c11_mch_bamboo_screen_paper_vat` P1、`c11_mch_cane_iron_roller_crusher` P1、`c11_mch_copper_wire_drawbench` P1、`c11_mch_four_vat_stepped_dyeworks` P1、`c11_mch_fruitwood_cured_smokehouse` P1、`c11_mch_gem_cutting_water_bench` P1、`c11_mch_hand_crank_butter_churn` P1、`c11_mch_leadscrew_precision_lathe` P1、`c11_mch_leather_tanning_tumbler` P1 |
| 09 | pack_c11_mh_mid_tier_forged_arsenal | L068 | 2 | `c11_mhg_glowsilk_spiderweb_mantilla` P1、`c11_mhg_mudgator_carapace_greatcloak` P1 |
| 10 | pack_c11_deepwell_traps_puzzles_and_camps | L069 | 10 | `c11_trp_alcove_spike_wall` P1、`c11_trp_biolume_spore_safe_lodge` P1、`c11_trp_dart_bore_bluestone_pillar` P1、`c11_trp_dual_level_sluice_lock` P1、`c11_trp_frost_mist_fissure_grate` P1、`c11_trp_geode_ward_timber_cabin` P1、`c11_trp_harmonic_brass_chime_array` P1、`c11_trp_icecavern_stove_felt_tent` P1、`c11_trp_magma_shield_basalt_shelter` P1、`c11_trp_moss_stone_refuge_hut` P1 |

### W09，55 件（交 ZIP）

| Carbon | 包 | 写集 | 件数 | ID 与同次验收项 |
|---|---|---|---:|---|
| 01 | pack_c10_urban_streets_lanterns_and_clutter | L065 | 8 | `c10_urb_salted_fish_drying_rack` P1、`c10_urb_slanted_veggie_stall` P1、`c10_urb_stepped_cap_notice_pillar` P1、`c10_urb_stoneslab_alley_bench` P1、`c10_urb_twowheel_plank_handcart` P1、`c10_urb_vented_bread_hamper` P1、`c10_urb_wicker_flower_basket` P1、`c10_urb_windlass_street_well` P1 |
| 02 | pack_c11_music_arts_and_collectibles | L066 | 7 | `c11_col_halfling_merry_piccolo` P1、`c11_col_ironthorn_oxhorn_bugle` P1、`c11_col_island_cocoshell_lute` P1、`c11_col_miniature_ship_bottle` P1、`c11_col_pearwood_bentneck_pipa` P1、`c11_col_silverbell_hand_tambour` P1、`c11_col_steppe_horsehead_fiddle` P1 |
| 03 | pack_c11_artisan_workshops_and_machines | L067 | 9 | `c11_mch_luthier_steam_rib_bender` P1、`c11_mch_malt_roast_stir_kiln` P1、`c11_mch_mint_screw_coining_press` P1、`c11_mch_movable_lead_type_press` P1、`c11_mch_oak_screw_wine_press` P1、`c11_mch_olive_stone_edge_press` P1、`c11_mch_pottery_kick_throw_wheel` P1、`c11_mch_quench_fume_hood_trough` P1、`c11_mch_redbrick_glass_kiln` P1 |
| 04 | pack_c11_carriages_ships_and_airships | L041 | 7 | `c11_veh_deepwell_vertical_hoistpod` P1、`c11_veh_double_row_stagecoach` P1、`c11_veh_highalt_sounding_aerostat` P1、`c11_veh_inland_flatbottom_grainbarge` P1、`c11_veh_northern_dog_timber_sled` P1、`c11_veh_silverlake_painted_pleasureboat` P1、`c11_veh_cliffcrosser_sail_glider` C |
| 05 | pack_c11_17race_civilian_wardrobe_a | L070 | 4 | `c11_wda_dwf_highland_wool_cloak` P1、`c11_wda_elf_silvermoon_slit_robe` P1、`c11_wda_horc_frontier_wolfpelt_cape` P1、`c11_wda_hum_coachman_oilskin_cape` P1 |
| 06 | pack_c11_17race_civilian_wardrobe_b | L071 | 1 | `c11_wdb_dragonborn_scaleweave_robe` P1 |
| 07 | pack_c2_wardrobe_fashion_dyes | L072 | 1 | `c2_ward_cloak_greyharbor_storm_oilskin_cape` P1 |
| 08 | pack_c3_culture_astral_monastic_order | L073 | 6 | `c3_as_bld_alabaster_zenith_observatory` P1、`c3_as_bld_starfall_vellum_cloister_library` P1、`c3_as_furn_armillary_astrologer_lectern` P1、`c3_as_furn_celestial_scroll_pigeonhole_rack` P1、`c3_as_inst_crystal_chime_celesta_box` P1、`c3_as_wep_meteoric_silver_quarterstaff` P1 |
| 09 | pack_c3_culture_commonwealth_copperanvil | L074 | 6 | `c3_ca_bld_geothermal_malt_brewhouse` P1、`c3_ca_bld_stepped_gable_assay_guildhall` P1、`c3_ca_furn_riveted_strongbox_vault_counter` P1、`c3_ca_garment_runesmith_leather_apron_coat` P1、`c3_ca_inst_forged_bronze_carillon_horn` P1、`c3_ca_wep_mithril_inlaid_greataxe` P1 |
| 10 | pack_c3_culture_clockwork_relic_expedition | L075 | 6 | `c3_cw_bld_skylight_truss_drafting_hall` P1、`c3_cw_furn_pulley_tilt_drafting_workbench` P1、`c3_cw_furn_relic_specimen_glass_vitrine` P1、`c3_cw_inst_brass_reed_portative_organ` P1、`c3_cw_relic_perpetual_escapement_core` P1、`c3_cw_wep_ratchet_repeating_heavy_crossbow` P1 |

### W10，74 件

| Carbon | 包 | 写集 | 件数 | ID 与同次验收项 |
|---|---|---|---:|---|
| 01 | pack_c11_artisan_workshops_and_machines | L067 | 9 | `c11_mch_sheet_metal_flattener` P1、`c11_mch_spice_wind_winnow_sifter` P1、`c11_mch_tailor_steam_press_board` P1、`c11_mch_treadle_shuttle_loom` P1、`c11_mch_twin_gear_bellows_forge` P1、`c11_mch_twin_granite_stone_mill` P1、`c11_mch_two_tier_jacquard_loom` P1、`c11_mch_water_driven_rip_sawmill` P1、`c11_mch_water_drop_forge_hammer` P1 |
| 02 | pack_c3_culture_mistfen_apothecary_coven | L076 | 6 | `c3_mf_bld_stilted_bamboo_apothecary_hall` P1、`c3_mf_furn_thirty_six_dye_vat_workbench` P1、`c3_mf_garment_reed_woven_rain_cape` P1、`c3_mf_inst_gourd_bamboo_hulusi_flute` P1、`c3_mf_wep_bitter_bamboo_herb_sickle_staff` P1、`c3_mf_bld_indigo_dyeworks_drying_pavilion` C |
| 03 | pack_c4_culture_astral_order_scriptorium_sanctuary | L077 | 6 | `c4_as_bld_celestial_sundial_scriptorium` P1、`c4_as_furn_illuminated_vellum_copyist_desk` P1、`c4_as_furn_meteor_sand_clepsydra_stand` P1、`c4_as_inst_hanging_meteoric_tubular_chimes` P1、`c4_as_lab_starfall_resonator_vault` P1、`c4_as_wep_astrolabe_censer_flail_mace` P1 |
| 04 | pack_c4_culture_copperanvil_deepforge_railworks | L078 | 5 | `c4_ca_bld_blast_furnace_trip_hammer_foundry` P1、`c4_ca_furn_double_horn_mithril_anvil_station` P1、`c4_ca_inst_resonant_basalt_lithophone` P1、`c4_ca_lab_minecart_turntable_switchhouse` P1、`c4_ca_wep_runic_forge_maul_hammer` P1 |
| 05 | pack_c4_culture_ironthorn_frostpass_garrison | L079 | 6 | `c4_it_bld_timber_hotspring_bath_barracks` P1、`c4_it_furn_halberd_shield_armory_stand` P1、`c4_it_garment_tattered_marchwarden_fur_cloak` P1、`c4_it_inst_rawskin_march_wardrum` P1、`c4_it_wep_spiked_ironwood_pavise_shield` P1、`c4_it_bld_frostpass_portcullis_tollgate` K |
| 06 | pack_c1_furnishings_interior_fixtures | L010 | 10 | `c5_furn_alchemist_alembic_rainbow_vials_bench` P1、`c5_furn_apothecary_rafter_herb_drying_frame` P1、`c5_furn_bakery_tiered_pastry_cooling_rack` P1、`c5_furn_carved_four_poster_draped_bed` P1、`c5_furn_guild_abacus_ledger_teller_counter` P1、`c5_furn_kitchen_hanging_copper_pans_hutch` P1、`c5_furn_larder_waxed_cheese_cured_ham_rack` P1、`c5_furn_scholar_bookcase_scattered_scrolls` P1、`c5_furn_tailor_dressform_silk_bolts_table` P1、`c1_furn_mithril_clasped_camphor_chest` A |
| 07 | pack_c6_random_encounters_and_copy_audit | L080 | 2 | `c6_enc_broken_axle_wagon` P1、`c6_enc_stolen_tax_chest` A |
| 08 | pack_c6_isekai_slow_life_homestead | L028 | 11 | `c6_home_net_drying_rack` P1、`c6_home_patio_tea_table` P1、`c6_home_rattan_rocking_chair` P1、`c6_home_red_apple_tree` P1、`c6_home_sloped_wood_henhouse` P1、`c6_home_stone_flour_quern` P1、`c6_home_timber_livestock_pen` P1、`c6_home_treadle_weaving_loom` P1、`c6_home_wood_chopping_block` P1、`c6_home_wood_milking_stand` P1、`c6_home_wool_shearing_table` P1 |
| 09 | pack_c6_homeland_spawns_villages | L029 | 10 | `c6_homeland_elf_bough_cottage` P1、`c6_homeland_elf_root_teapost` P1、`c6_homeland_elf_vine_herb_stall` P1、`c6_homeland_harbor_canvas_seafood_stall` P1、`c6_homeland_harbor_hawser_waystation` P1、`c6_homeland_harbor_shipwood_cot` P1、`c6_homeland_human_birch_farmhouse` P1、`c6_homeland_human_postroad_stable` P1、`c6_homeland_orc_pelt_bazaar_stall` P1、`c6_homeland_orc_rib_butcher_shed` P1 |
| 10 | pack_c7_mh_apex_monsters_and_gear | L012 | 9 | `c7_apex_gear_blacksteel_taildrake` P1、`c7_apex_gear_brimstone_twinsalamander` P1、`c7_apex_gear_darkmagnet_armorrhino` P1、`c7_apex_gear_frostwing_icedrake` P1、`c7_apex_gear_goldplate_scorpking` P1、`c7_apex_gear_icecrown_mammoth` P1、`c7_apex_gear_ironbeak_hammershark` P1、`c7_apex_gear_riptide_seawyrm` P1、`c7_apex_gear_sandstorm_hornwhale` P1 |

### W11，85 件

| Carbon | 包 | 写集 | 件数 | ID 与同次验收项 |
|---|---|---|---:|---|
| 01 | pack_c7_homeland_micro_villages_b | L030 | 8 | `c7_homeb_catfolk_treetop_lookout_lodge` P1、`c7_homeb_duergar_blackstone_kiln` P1、`c7_homeb_duergar_quench_hammer_forge` P1、`c7_homeb_duergar_rail_ore_depot` P1、`c7_homeb_giantkin_cedar_longhall` P1、`c7_homeb_giantkin_mossstone_sheepfold` P1、`c7_homeb_gnome_brass_pipe_organ_house` P1、`c7_homeb_gnome_clockdrive_test_shed` P1 |
| 02 | pack_c7_territory_town_building_kits | L031 | 10 | `c7_town_housing_cottage_t1` P1、`c7_town_housing_rowhouse_t2` P1、`c7_town_lord_manor_t1` P1、`c7_town_lord_manor_t2` P1、`c7_town_lumber_t1` P1、`c7_town_lumber_t2` P1、`c7_town_lumber_t3` P1、`c7_town_quarry_t1` P1、`c7_town_quarry_t2` P1、`c7_town_quarry_t3` P1 |
| 03 | pack_c8_artisan_crafts_music_and_alchemy | L081 | 8 | `c8_art_bellows_reed_accordion` P1、`c8_art_brass_bar_marimba_frame` P1、`c8_art_brass_coiled_hunt_horn` P1、`c8_art_carved_wood_frame_harp` P1、`c8_art_oxhide_double_headed_drum` P1、`c8_art_pearwood_bentneck_lute` P1、`c8_art_purple_bamboo_long_flute` P1、`c8_art_six_chord_classical_guitar` P1 |
| 04 | pack_c8_mh_subspecies_and_endgame_gear | L082 | 9 | `c8_end_gear_jadeplate_pangolord` P1、`c8_end_gear_prismhorn_monocular` P1、`c8_end_gear_quicksand_goldmantis` P1、`c8_end_gear_rediron_moltencrab` P1、`c8_end_gear_silvercrest_galehawk` P1、`c8_end_gear_storm_azurewyvern` P1、`c8_end_gear_thunderhoof_violetstag` P1、`c8_end_gear_venomfog_plumeserpent` P1、`c8_end_blackmire_polyboa` D |
| 05 | pack_c8_random_biome_landmarks | L083 | 7 | `c8_lnd_alpine_shepherd_fold` P1、`c8_lnd_boulder_windbreak_hollow` P1、`c8_lnd_cliff_wild_beehive` P1、`c8_lnd_deadtree_crow_roost` P1、`c8_lnd_frozen_lake_ice_hole` P1、`c8_lnd_lightning_hollow_camphor` P1、`c8_lnd_rotted_dam_waterwheel` K |
| 06 | pack_c8_interior_shops_and_guild_rooms | L032 | 9 | `c8_shop_furn_lute_chord_rack` P1、`c8_shop_furn_mortar_dosing_desk` P1、`c8_shop_furn_movable_type_press` P1、`c8_shop_furn_pawnbroker_high_desk` P1、`c8_shop_furn_pelt_stretcher_frame` P1、`c8_shop_furn_pitch_resonance_desk` P1、`c8_shop_furn_silk_bolt_rack` P1、`c8_shop_furn_specimen_glass_case` P1、`c8_shop_furn_stepped_book_wall` P1 |
| 07 | pack_c8_living_town_streets_and_squares | L055 | 9 | `c8_str_locust_shade_court` P1、`c8_str_nightwatch_booth` P1、`c8_str_open_smithy_shed` P1、`c8_str_open_timber_stage` P1、`c8_str_pottery_wicker_stall` P1、`c8_str_spice_driedfruit_arcade` P1、`c8_str_stepped_stone_well` P1、`c8_str_stone_arch_skybridge` P1、`c8_str_used_book_curio_stall` P1 |
| 08 | pack_c9_world_event_and_estate_blueprints | L009 | 9 | `c9_blp_baycliff_belvedere_villa` P1、`c9_blp_brickoven_bakery_branch` P1、`c9_blp_corner_horology_branch` P1、`c9_blp_deepwell_outpost_stockade` P1、`c9_blp_garland_ribbon_belltower` P1、`c9_blp_highland_hearth_manor` P1、`c9_blp_huntgear_tannery_branch` P1、`c9_blp_peace_arbor_memorial_arch` P1、`c9_blp_pinebough_lantern_waystation` P1 |
| 09 | pack_c9_grand_capital_core_plazas | L033 | 12 | `c9_cap_fg_beast_hunt_monument` P1、`c9_cap_fg_heated_stone_stables` P1、`c9_cap_fg_heavy_timber_hunters_hall` P1、`c9_cap_fg_thickwall_supply_armory` P1、`c9_cap_fg_three_tier_beacon_keep` P1、`c9_cap_iv_granite_twin_causeway` P1、`c9_cap_iv_redanvil_prime_forge` P1、`c9_cap_iv_stone_vault_alehall` P1、`c9_cap_iv_veinsilver_assay_vault` P1、`c9_cap_wb_canopy_lantern_bridge` P1、`c9_cap_wb_lattice_flora_conservatory` P1、`c9_cap_wb_spring_lyric_stage` P1 |
| 10 | pack_c9_rare_encounter_clue_sites | L084 | 4 | `c9_clu_century_fragrant_orchard` P1、`c9_clu_claw_charred_great_trunk` P1、`c9_clu_cliff_recessed_lift_cage` P1、`c9_clu_triple_locked_iron_chest` A |

### W12，89 件（交 ZIP）

| Carbon | 包 | 写集 | 件数 | ID 与同次验收项 |
|---|---|---|---:|---|
| 01 | pack_c9_deepwell_secret_floors_and_bosses | L034 | 10 | `c9_dws_enc_lost_miner_stonehut` P1、`c9_dws_enc_myconid_grove_bazaar` P1、`c9_dws_enc_sanctum_bronze_vaulthouse` P1、`c9_dws_enc_subterranean_moss_conservatory` P1、`c9_dws_str_broken_chain_zipline_well` P1、`c9_dws_str_bronze_hydro_hatch` P1、`c9_dws_str_minecart_switch_turnout` P1、`c9_dws_enc_glowspring_rest_pavilion` C、`c9_dws_mon_ancient_stalactite_tortoise` D、`c9_dws_mon_biolume_spore_crab` D |
| 02 | pack_c9_hub_social_exhibits_and_life | L085 | 10 | `c9_exh_artisan_crest_casket` P1、`c9_exh_attire_turntable_dais` P1、`c9_exh_auction_gavel_rostrum` P1、`c9_exh_caravan_sample_wagon` P1、`c9_exh_carved_twinblade_rack` P1、`c9_exh_deed_registry_desk` P1、`c9_exh_dockside_jib_hoist` P1、`c9_exh_draped_cloak_mannequin` P1、`c9_exh_four_realms_rate_board` P1、`c9_exh_grand_guild_bounty_board` P1 |
| 03 | pack_c11_mh_ecosystem_mid_tier_beasts | L040 | 11 | `c11_mhb_mon_crimsonmane_crag_lion` D、`c11_mhb_mon_crystalback_burrow_beetle` D、`c11_mhb_mon_frostfang_tundra_wolf` D、`c11_mhb_mon_goldscale_rattle_python` D、`c11_mhb_mon_ironmane_splitwood_boar` D、`c11_mhb_mon_lodestone_rockplate_beast` D、`c11_mhb_mon_magmashell_rollrock_beast` D、`c11_mhb_mon_miasma_bonespike_newt` D、`c11_mhb_mon_mistwood_mimic_mantis` D、`c11_mhb_mon_mossback_maul_bear` D、`c11_mhb_mon_mudarmor_gator_tortoise` D |
| 04 | pack_c2_fauna_natural_wildlife | L003 | 9 | `c2_fauna_forest_sika_deer` D、`c2_fauna_highland_wool_sheep` D、`c2_fauna_meadow_grey_hare` D、`c2_fauna_mountain_brown_bear` D、`c2_fauna_northern_grey_wolf` D、`c2_fauna_pelagic_reef_turtle` D、`c2_fauna_plow_water_ox` D、`c2_fauna_pond_green_frog` D、`c2_fauna_thicket_hedgehog` D |
| 05 | pack_c6_mh_monster_ecology_parts | L004 | 8 | `c6_mhe_ironscale_pangolin` D、`c6_mhe_jadescale_waterbeast` D、`c6_mhe_magmacore_tortoise` D、`c6_mhe_mire_king_crab` D、`c6_mhe_mist_scythe_mantis` D、`c6_mhe_mossback_bear` D、`c6_mhe_obsidian_boar` D、`c6_mhe_prism_beetle` D |
| 06 | pack_c7_homeland_micro_villages_b | L030 | 8 | `c7_homeb_gnome_cogwheel_horology` P1、`c7_homeb_halfling_creek_grist_cot` P1、`c7_homeb_halfling_thatch_jam_kitchen` P1、`c7_homeb_halfling_turf_archdoor_cot` P1、`c7_homeb_lizardfolk_fen_dugout_landing` P1、`c7_homeb_lizardfolk_smokefish_bamboo_hut` P1、`c7_homeb_ridgeborn_boulder_windbreak_hall` P1、`c7_homeb_tiefling_crimson_elixir_lab` P1 |
| 07 | pack_c8_interior_shops_and_guild_rooms | L032 | 9 | `c8_shop_furn_tactical_sand_table` P1、`c8_shop_furn_tailor_cutting_table` P1、`c8_shop_hundred_herb_apothecary` P1、`c8_shop_hunter_taxidermy_lodge` P1、`c8_shop_redbrick_hearth_bakery` P1、`c8_shop_tiered_archive_bookhall` P1、`c8_shop_furn_dough_proof_cabinet` A、`c8_shop_furn_guild_dossier_cabinet` A、`c8_shop_furn_herb_drying_cabinet` A |
| 08 | pack_c9_world_event_and_estate_blueprints | L009 | 9 | `c9_blp_rebraced_timber_granary` P1、`c9_blp_renewed_stone_watchtower` P1、`c9_blp_reopened_hearth_smithy` P1、`c9_blp_riverbank_amphibious_depot` P1、`c9_blp_silk_dyehouse_branch` P1、`c9_blp_steppe_felt_trade_camp` P1、`c9_blp_twin_wagon_caravan_camp` P1、`c9_blp_wheatsheaf_festive_hall` P1、`c9_blp_whitebirch_spring_villa` P1 |
| 09 | pack_c9_grand_freeport_landmarks | L035 | 12 | `c9_fpt_bronze_tide_clock_arch` P1、`c9_fpt_counterweight_winch_tower` P1、`c9_fpt_cypress_sea_belvedere` P1、`c9_fpt_expedition_supply_vault` P1、`c9_fpt_four_realms_exchange` P1、`c9_fpt_glass_alchemy_orangery` P1、`c9_fpt_grand_adventurers_guild` P1、`c9_fpt_harbor_beacon_lighthouse` P1、`c9_fpt_open_flame_kitchen_stage` P1、`c9_fpt_provenance_vault_hall` P1、`c9_fpt_silk_dye_tailor_house` P1、`c9_fpt_tiered_bard_theater` P1 |
| 10 | pack_c9_rare_crops_orchards_and_crafts | L086 | 3 | `c9_har_oldvine_blood_orange` P1、`c9_har_rattan_picnic_hamper` P1、`c9_har_snowline_rockcandy_apple` P1 |

### W13，78 件（交 ZIP）

| Carbon | 包 | 写集 | 件数 | ID 与同次验收项 |
|---|---|---|---:|---|
| 01 | pack_c9_hub_social_exhibits_and_life | L085 | 9 | `c9_exh_miniature_estate_table` P1、`c9_exh_parasol_cafe_table_set` P1、`c9_exh_party_recruit_board` P1、`c9_exh_provenance_weapon_vitrine` P1、`c9_exh_stone_dove_water_basin` P1、`c9_exh_velvet_relic_pedestal` P1、`c9_exh_wrought_seaview_bench` P1、`c9_exh_bard_tip_coffer_stand` A、`c9_exh_carved_compass_fountain` W |
| 02 | pack_c11_mh_ecosystem_mid_tier_beasts | L040 | 11 | `c11_mhb_mon_obsidian_bonecrush_hound` D、`c11_mhb_mon_rimeplate_boulder_armadillo` D、`c11_mhb_mon_saltcrust_waterjet_beast` D、`c11_mhb_mon_sanddive_sickle_scorpion` D、`c11_mhb_mon_sawclaw_reef_giantcrab` D、`c11_mhb_mon_sulfur_twinhorn_bull` D、`c11_mhb_mon_thunderhoof_gallop_beast` D、`c11_mhb_mon_twintail_gale_weasel` D、`c11_mhb_mon_venomsac_bellow_toad` D、`c11_mhb_mon_venomthorn_crest_lizard` D、`c11_mhb_mon_voltfin_tiger_landshark` D |
| 03 | pack_c11_living_world_story_props_and_clues | L087 | 2 | `c11_sty_locked_empty_bank_casket` A、`c11_sty_unclaimed_waystation_trunk` A |
| 04 | pack_c2_fauna_natural_wildlife | L003 | 8 | `c2_fauna_tidal_sand_crab` D、`c2_fauna_tundra_antler_elk` D、`c5_fau_cliff_mountain_goat` D、`c5_fau_forest_spotted_deer` D、`c5_fau_meadow_brown_hare` D、`c5_fau_riverbank_otter` D、`c5_fau_thicket_hedgehog` D、`c5_fau_woodland_red_fox` D |
| 05 | pack_c2_monsters_isekai_ecology | L042 | 7 | `c2_mon_boss_sunken_belfry_bronze_colossus` D、`c2_mon_colonial_living_plate_armor` D、`c2_mon_magma_crucible_salamander` D、`c2_mon_shrieking_abyss_mandrake` D、`c2_mon_sporelight_walking_myconid_guard` D、`c2_mon_stalactite_amber_gel_slime` D、`c2_mon_treasure_chest_hermit_mimic` D |
| 06 | pack_c6_guild_and_frontier_halls | L005 | 8 | `c6_guild_beast_tamer_paddock` G+C、`c6_guild_belltower_sentry_post` G+C、`c6_guild_blacksmith_forge_yard` G+C、`c6_guild_carpenter_sawmill_yard` G+C、`c6_guild_mana_crystal_watchtower` G+C、`c6_guild_ranger_timber_watchpost` G+C、`c6_guild_stonemason_ashlar_yard` G+C、`c6_guild_tannery_drying_shed` G+C |
| 07 | pack_c6_mh_monster_ecology_parts | L004 | 8 | `c6_mhe_redhorn_aurochs` D、`c6_mhe_sandstone_boa` D、`c6_mhe_shadow_strigibear` D、`c6_mhe_silversilk_spider` D、`c6_mhe_thorn_sand_scorpion` D、`c6_mhe_thunder_mane_lion` D、`c6_mhe_venomcrest_salamander` D、`c6_mhe_whitefur_snow_ape` D |
| 08 | pack_c7_mh_apex_monsters_and_gear | L012 | 8 | `c7_apex_avalanche_sabertooth` D、`c7_apex_brimstone_twinsalamander` D、`c7_apex_coralback_seaturtle` D、`c7_apex_darkmagnet_armorrhino` D、`c7_apex_gloomfungus_scythebug` D、`c7_apex_magmacrown_tyrant` D、`c7_apex_redsand_frilldrake` D、`c7_apex_sandstorm_hornwhale` D |
| 09 | pack_c8_mh_subspecies_and_endgame_gear | L053 | 8 | `c8_end_embermane_flamelion` D、`c8_end_frostbone_archmammoth` D、`c8_end_jadeplate_pangolord` D、`c8_end_obsidian_magmaape` D、`c8_end_prismhorn_monocular` D、`c8_end_quicksand_goldmantis` D、`c8_end_rediron_moltencrab` D、`c8_end_thunderhoof_violetstag` D |
| 10 | pack_c9_deepwell_secret_floors_and_bosses | L034 | 9 | `c9_dws_mon_cinder_twinhead_hound` D、`c9_dws_mon_darkriver_lure_wyrm` D、`c9_dws_mon_frostmarrow_ice_pangolin` D、`c9_dws_mon_magma_amethyst_lizard` D、`c9_dws_mon_mirror_prism_beetle` D、`c9_dws_mon_starhusk_refraction_mantis` D、`c9_dws_mon_umbral_scythe_spider` D、`c9_dws_mon_verdigris_ironeater_golem` D、`c9_dws_str_inverted_spire_span` G |

## 写集索引

相对于 src/content/packs/。同目录内只准写列出的文件，跨目录按行内分组。

| 锁 | 目录与文件 |
|---|---|
| L001 | `./` manifest.json<br>`quests_factions/quest_bespoke_props/` bespoke.js、index.js |
| L002 | `buildings_civic/` civicLandmarks.js、civicStreetFacilities.js、descriptorFactory.js、index.js、mastercraftPart1.js、palettes.js、voxelMesher.js |
| L003 | `fauna/` faunaSpeciesSpecs.js、index.js、mastercraftPart1.js、mastercraftPart2.js、voxelFaunaMesher.js |
| L004 | `monsters/mh_monster_ecology_parts/` index.js、mastercraftPart2.js、mhVoxelMesher.js、monsterSpecs.js、partAndTrackSpecs.js |
| L005 | `buildings_civic/guild_and_frontier_halls/` guildFrontierSpecs.js、guildFrontierVoxelBuilder.js、index.js、mastercraftPart1.js |
| L006 | `cultures/greyharbor_shipyard_admiralty/` admiraltyEntries.js、admiraltyHelpers.js、admiraltyVoxelMesher.js、index.js |
| L007 | `flora/` cherry.js、floraSculpts.js、index.js、mastercraftPart1.js、mastercraftPart2.js、voxelFloraMesher.js |
| L008 | `biomes/desert_oasis_and_volcanic_landforms/` index.js、landformCatalogSpecs.js、landformSculptRecipes.js、landformVoxelMesher.js、mastercraftPart1.js、mastercraftPart2.js |
| L009 | `settlement_layouts/world_event_and_estate_blueprints/` blueprintVoxelEngine.js、estateAndBranchBlueprints.js、index.js、mastercraftPart1.js、mastercraftPart2.js、renewalAndFestivalVariants.js |
| L010 | `furnishings/` furnishingClusterRecipesC5.js、furnishingRecipes.js、index.js、mastercraftPart1.js、mastercraftPart2.js、voxelFurnishingMesher.js |
| L011 | `weapons_tools/mh_monster_forged_gear/` armorSpecs.js、frosthorn.js、index.js、mastercraftPart2.js、monsterForgeHelpers.js、monsterVoxelMesher.js、weaponSpecs.js |
| L012 | `monsters/mh_apex_monsters_and_gear/` apexGearSpecs.js、apexMonsterSpecs.js、apexPartSpecs.js、apexVoxelMesher.js、index.js、mastercraftPart2.js |
| L013 | `cultures/seasonal_festivals_and_fairs/` festivalCatalogSpecs.js、festivalSculptRecipes.js、festivalVoxelMesher.js、index.js、mastercraftPart1.js |
| L014 | `labyrinth_structures/` index.js、inhabitedStructures.js、mastercraftPart1.js、sparseEnclaves.js、spatialHelpers.js、voxelMeshBuilder.js |
| L015 | `premises/` index.js、mastercraftPart1.js、premisesBlueprintsData.js、premisesGreedyVoxelBuilder.js |
| L016 | `buildings_rural/` index.js、mastercraftPart1.js、microVoxelMesher.js、ruralSpecs.js |
| L017 | `subterranean/` index.js、mastercraftPart1.js、strataDefinitions.js、voxelSubterraneanMesher.js |
| L018 | `flora/temperate_and_birch_forests/` birchForestMesher.js、birchForestSpecs.js、index.js、mastercraftPart1.js、mastercraftPart2.js |
| L019 | `cultures/concord_emerald_bough/` emeraldBoughAssets.js、emeraldBoughVoxelMesher.js、index.js、mastercraftPart1.js |
| L020 | `cultures/kingdom_greyharbor_south/` greyharborEntries.js、greyharborHelpers.js、greyharborVoxelMesher.js、index.js |
| L021 | `cultures/marches_ironthorn/` index.js、ironthornSpecs.js、mastercraftPart1.js、voxelMesher.js |
| L022 | `cultures/kingdom_morningstar/` index.js、mastercraftPart1.js、voxelCultureEngine.js |
| L023 | `cultures/pelagic_eight_isles/` index.js、mastercraftPart1.js、pelagicArchitectureAndHome.js、pelagicAttireArmsAndFeast.js、pelagicVoxelMesher.js |
| L024 | `cultures/clockwork_grand_orrery_foundry/` attireToolsDishesAndQuest.js、index.js、mastercraftPart1.js、rotundaPremisesAndFurnishings.js、voxelMesher.js |
| L025 | `cultures/emerald_bough_starlight_sanctum/` index.js、mastercraftPart1.js、starlightSanctumAssets.js、starlightSanctumMesher.js、wisteria.js |
| L026 | `cultures/pelagic_coral_sanctuary_regatta/` index.js、mastercraftPart1.js、regattaArchitectureAndCraft.js、regattaFestivalAndVoyage.js、regattaVoxelMesher.js |
| L027 | `cultures/steppe_naadam_caravan_bazaar/` index.js、mastercraftPart1.js、naadamAssets.js、naadamVoxelEngine.js |
| L028 | `furnishings/isekai_slow_life_homestead/` homesteadRecipesFarmLivestock.js、homesteadRecipesWorkshopLiving.js、index.js、mastercraftPart1.js、mastercraftPart2.js、voxelHomesteadMesher.js |
| L029 | `buildings_rural/homeland_spawns_villages/` homelandSpecs.js、homelandVoxelMesher.js、index.js、mastercraftPart1.js、mastercraftPart2.js |
| L030 | `buildings_rural/homeland_micro_villages_b/` homelandVillagesBSpecs.js、homelandVillagesBVoxelBuilder.js、index.js、mastercraftPart1.js |
| L031 | `settlement_layouts/territory_town_building_kits/` defenseMarketHousingKits.js、index.js、manorProductionKits.js、mastercraftPart1.js、mastercraftPart2.js、townVoxelEngine.js |
| L032 | `premises/interior_shops_and_guild_rooms/` index.js、interiorShopsSpecs.js、interiorShopsVoxelBuilder.js、mastercraftPart1.js、mastercraftPart2.js |
| L033 | `buildings_civic/grand_capital_core_plazas/` capitalPalettesAndHubSpecs.js、capitalVoxelEngine.js、dawncrestAndWhitebirchPlazas.js、index.js、ironveinAndFrostgatePlazas.js、mastercraftPart1.js |
| L034 | `labyrinth_structures/deepwell_secret_floors_and_bosses/` index.js、secretFloorVoxelEngine.js、secretMonsterAndRelicSpecs.js、secretStructureSpecs.js |
| L035 | `buildings_civic/grand_freeport_landmarks/` freeportLandmarkSpecs.js、freeportVoxelEngine.js、index.js、mastercraftPart1.js |
| L036 | `settlement_layouts/` index.js、landmarks.js、mastercraftPart1.js、planners.js、polities.js、voxelMesher.js |
| L037 | `fauna/ambient_wildlife_and_critters/` ambientFaunaVoxelEngine.js、ambientWildlifeSpecs.js、index.js、mastercraftPart1.js、mastercraftPart2.js |
| L038 | `buildings_rural/farmlands_pastures_and_fences/` farmlandPlotsAndFencesSculptors.js、farmlandVoxelEngine.js、index.js、mastercraftPart1.js、mastercraftPart2.js、ruralLaborAndBuildingsSculptors.js |
| L039 | `biomes/ancient_ruins_and_shrines/` ancientRuinsAndColonnades.js、colossiObservatoriesAndShrines.js、index.js、mastercraftPart1.js、ruinVoxelEngine.js |
| L040 | `monsters/mh_ecosystem_mid_tier_beasts/` index.js、mastercraftPart1.js、mastercraftPart2.js、midTierBeastSpecs.js、midTierBeastVoxelEngine.js、midTierTrackAndPartSpecs.js |
| L041 | `maritime/carriages_ships_and_airships/` index.js、landCarriagesSculptors.js、mastercraftPart1.js、mastercraftPart2.js、merchantWagon.js、seafaringVesselsSculptors.js、skyAirshipsSculptors.js、vehicleVoxelEngine.js |
| L042 | `monsters/` articulatedMonsterMesher.js、index.js、mastercraftPart1.js、monsterSculpts.js |
| L043 | `pets/` index.js、mastercraftPart1.js、petSpecs.js、petVoxelMesher.js |
| L044 | `maritime/` index.js、islandsAndEncounters.js、mastercraftPart1.js、vessels.js、voxelMesher.js |
| L045 | `cultures/neutral_steppe_nomad_khanate/` index.js、mastercraftPart1.js、steppeAssets.js、steppeVoxelEngine.js |
| L046 | `cultures/mistfen_spore_alchemists_market/` index.js、mastercraftPart1.js、mistfenMarketMesher.js、mistfenMarketSpecs.js |
| L047 | `cultures/morningstar_harvest_tourney/` index.js、mastercraftPart1.js、voxelTourneyEngine.js |
| L048 | `labyrinth_structures/labyrinth_floors_and_ff_crystals/` floorBiomesAndCrystals.js、gatesAndTraps.js、index.js、labyrinthVoxelEngine.js、mastercraftPart1.js、mastercraftPart2.js |
| L049 | `pets/wow_mounts_caravans_companions/` index.js、mastercraftPart1.js、mastercraftPart2.js、mountCaravanCatalog.js、mountCaravanSculptors.js、voxelMountCaravanMesher.js |
| L050 | `labyrinth_structures/deepwell_biomes_and_living_npcs/` deepwellBiomesAndCamps.js、deepwellVoxelBuilder.js、index.js、livingNpcEncounters.js、mastercraftPart1.js、mastercraftPart2.js |
| L051 | `flora/seasonal_crops_orchards_fish/` aquaticFishCatalog.js、cropsOrchardsCatalog.js、index.js、mastercraftPart1.js、mastercraftPart2.js、slowLifeSculptors.js、slowLifeToolsCatalog.js、voxelSlowLifeMesher.js |
| L052 | `labyrinth_structures/deepwell_boss_arenas_and_relics/` arenaMechanismSpecs.js、arenaVoxelBuilder.js、commissionNarrativeSpecs.js、index.js、mastercraftPart1.js、mastercraftPart2.js |
| L053 | `monsters/mh_subspecies_and_endgame_gear/` endgameGearSpecs.js、endgameMonsterSpecs.js、endgamePartSpecs.js、endgameVoxelMesher.js、index.js、mastercraftPart1.js、mastercraftPart2.js |
| L054 | `fauna/ranch_livestock_pets_and_coops/` index.js、mastercraftPart1.js、mastercraftPart2.js、ranchCompanionPetsCatalog.js、ranchCoopsPropsCatalog.js、ranchLivestockCatalog.js、ranchSculptors.js、voxelRanchMesher.js |
| L055 | `settlement_layouts/living_town_streets_and_squares/` alleywayCorners.js、index.js、mastercraftPart1.js、mastercraftPart2.js、plazaAndMarketScenes.js、streetVoxelEngine.js |
| L056 | `buildings_civic/warfront_and_calamity_setpieces/` index.js、mastercraftPart1.js、mastercraftPart2.js、warfrontBuildings.js、warfrontSetpieceProps.js、warfrontVoxelEngine.js |
| L057 | `pets/rare_color_morph_companions/` index.js、mastercraftPart1.js、mastercraftPart2.js、rareCompanionVoxelMesher.js、rareCritterSpecs.js、rareMountSpecs.js |
| L058 | `flora/seasonal_crops_orchards_fish/` aquaticFishCatalog.js、cropsOrchardsCatalog.js、index.js、mastercraftPart1.js、mastercraftPart2.js、mastercraftPart3.js、slowLifeSculptors.js、slowLifeToolsCatalog.js、voxelSlowLifeMesher.js |
| L059 | `biomes/` index.js、mastercraftPart1.js、ruralTransitionSculpts.js、voxelWonderBuilder.js |
| L060 | `flora/alpine_snow_and_highland_flora/` alpineVoxelEngine.js、conifersAndShrubs.js、highlandRocksAndSprings.js、index.js、mastercraftPart1.js、mastercraftPart2.js |
| L061 | `maritime/coastal_saltmarsh_and_reefs/` coastalSaltmarshSpecs.js、coastalSaltmarshVoxelBuilder.js、index.js、mastercraftPart1.js、mastercraftPart2.js |
| L062 | `flora/alpine_snow_and_highland_flora/` alpineVoxelEngine.js、conifersAndShrubs.js、highlandRocksAndSprings.js、index.js、mastercraftPart1.js |
| L063 | `settlement_layouts/roads_bridges_and_waystations/` bridgesAndRoadways.js、index.js、mastercraftPart1.js、mastercraftPart2.js、roadWaystationVoxelEngine.js、waystationsAndWaterworks.js |
| L064 | `subterranean/underdark_fungi_and_crystals/` index.js、mastercraftPart1.js、mastercraftPart2.js、sculptorsCrystalsAndCrossings.js、sculptorsFungiAndFlora.js、underdarkVoxelMesher.js |
| L065 | `furnishings/urban_streets_lanterns_and_clutter/` index.js、mastercraftPart1.js、mastercraftPart2.js、urbanCatalogA.js、urbanCatalogB.js、urbanFurnishingHelpers.js、urbanSculptors.js、voxelUrbanMesher.js |
| L066 | `relics_artifacts/music_arts_and_collectibles/` collectibleVoxelMesher.js、curiosAndArtSpecs.js、index.js、instrumentsSpecs.js、mastercraftPart1.js、mastercraftPart2.js、teaAndBoardgameSpecs.js |
| L067 | `premises/artisan_workshops_and_machines/` index.js、mastercraftPart1.js、mastercraftPart2.js、workshopCatalogSpecs.js、workshopSculptRecipes.js、workshopVoxelMesher.js |
| L068 | `weapons_tools/mh_mid_tier_forged_arsenal/` index.js、mastercraftPart2.js、mhMidTierCatalogSpecs.js、mhMidTierRigHelpers.js、mhMidTierVoxelEngine.js |
| L069 | `labyrinth_structures/deepwell_traps_puzzles_and_camps/` deepwellTrapVoxelEngine.js、index.js、mastercraftPart1.js、mastercraftPart2.js、safeHousesAndCampSpecs.js、trapsAndPuzzlesSpecs.js |
| L070 | `wardrobe/civilian_wardrobe_17race_a/` civilianVoxelMesher.js、index.js、mastercraftPart1.js、mastercraftPart2.js、sculptorsDwarfGnomeHalforc.js、sculptorsHumanElfHalfling.js |
| L071 | `wardrobe/civilian_wardrobe_17race_b/` index.js、mastercraftPart1.js、wardrobe17RaceBMesher.js、wardrobe17RaceBSpecs.js |
| L072 | `wardrobe/` c5AdventurerGarments.js、garmentCatalog.js、garmentVoxelMesher.js、index.js、mastercraftPart2.js |
| L073 | `cultures/neutral_astral_monastic_order/` astralRecipes.js、astralVoxelMesher.js、index.js、mastercraftPart1.js |
| L074 | `cultures/commonwealth_copperanvil/` copperanvilCatalog.js、copperanvilMesher.js、index.js、mastercraftPart1.js |
| L075 | `cultures/neutral_clockwork_relic_expedition/` architectureAndLiving.js、gearAutomatonAndRelics.js、index.js、mastercraftPart1.js、voxelMesher.js |
| L076 | `cultures/neutral_mistfen_apothecary_coven/` index.js、mastercraftPart1.js、mistfenCultureSpecs.js、mistfenVoxelMesher.js |
| L077 | `cultures/astral_order_scriptorium_sanctuary/` index.js、mastercraftPart1.js、scriptoriumRecipes.js、scriptoriumVoxelMesher.js |
| L078 | `cultures/copperanvil_deepforge_railworks/` deepforgeCatalog.js、deepforgeMesher.js、index.js、mastercraftPart1.js |
| L079 | `cultures/ironthorn_frostpass_garrison/` frostpassSpecs.js、index.js、mastercraftPart1.js、voxelMesher.js |
| L080 | `quests_factions/random_encounters_and_copy_audit/` encounterPropSculptor.js、index.js、mastercraftPart1.js、mastercraftPart2.js、narrativeEncounterEntries.js、propEncounterEntries.js |
| L081 | `relics_artifacts/artisan_crafts_music_and_alchemy/` artisanVoxelMesher.js、index.js、mastercraftPart2.js、sculptorsAlchemyAndCurios.js、sculptorsCraftsAndMusic.js |
| L082 | `monsters/mh_subspecies_and_endgame_gear/` endgameGearSpecs.js、endgameMonsterSpecs.js、endgamePartSpecs.js、endgameVoxelMesher.js、index.js、mastercraftPart2.js |
| L083 | `biomes/random_biome_landmarks/` index.js、landmarkSpecs.js、landmarkVoxelMesher.js、mastercraftPart1.js、mastercraftPart2.js |
| L084 | `biomes/rare_encounter_clue_sites/` clueCatalogSpecs.js、clueSculptRecipes.js、clueVoxelMesher.js、index.js、mastercraftPart1.js、mastercraftPart2.js |
| L085 | `furnishings/hub_social_exhibits_and_life/` hubExhibitsSpecs.js、hubExhibitsVoxelBuilder.js、index.js、mastercraftPart1.js、mastercraftPart2.js |
| L086 | `flora/rare_crops_orchards_and_crafts/` index.js、mastercraftBlueprintsCatalog.js、mastercraftPart2.js、rareCropsAndOrchardsCatalog.js、rareHarvestVoxelMesher.js、secretDishesAndAgedBrewsCatalog.js |
| L087 | `quests_factions/living_world_story_props_and_clues/` guildAndHeartfeltClues.js、index.js、journeyAndUrbanClues.js、mastercraftPart1.js、storyPropVoxelEngine.js |

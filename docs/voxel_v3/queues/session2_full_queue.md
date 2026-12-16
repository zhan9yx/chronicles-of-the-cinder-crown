# Session 2（2-素材总库W01-W13精修）全量连续队列（共 148 件：60 栋建筑 + 88 件非食物原子拆件）

> 使用时机：等当前在途 `LA21–LA23`（`session2-LA21-23-30b.zip`）完成后，确认模式为 **`Neon` / `Gemini Neon`**，一次性发给 **Session 2**。保留此前已生成的 `LA21–LA23` 文件勿删。

## 全局硬性铁律（必须全程遵守）
1. **跑到底不停顿**：按下面顺序**逐波连续推进，直到整份清单全部跑完为止**；严禁完成 1 波就停下来等下载或问「要不要继续」。
   - 若本会话触发 Gemini Web 平台单回合 10 席新子代理上限：优先**复用已有 5 个子代理**连续接力；若平台仍硬性截断，则只把已完成波次的已验真文件稳妥留在磁盘（不要吐 10 件小 ZIP），输出简短进度并写明 `回复“继续 <下一波编号>”` 即可。
2. **内部质量绝不稀释**：每波严格 **10 件**（尾波可略多/少），每批 **5 子代理并行、每席严格 1 件**独立建模与验收；每波各自写入 `<wave>_routing_manifest.json` 与 `docs/voxel_v3/<wave>_evidence/` 验收 JSON。
3. **合并大包打包（每 ~30–60 件打 1 个大 ZIP）**：严禁每 10 件吐 1 个小 ZIP！按下方标注的 **ZIP 里程碑**，凑满一批（约 30–60 件）后合并打成 **1 个大 ZIP** 并展示 **1 张可点击下载卡片**（附精确文件名、文件数、字节数、完整 SHA-256），**展示完毕后立刻继续下一段，不要等用户下载！**（每隔 30–60 件打包既省点击，也防止云端容器长期未打包意外重置丢失。）
4. **零冲突 100% 纯本地**：仅写入全新独立 `<wave>_<short>.js` + manifest + evidence，保持 `git diff --stat` 为空（0 已有 tracked 文件改动）。严禁 `git push` / `git pull` / 无关网络命令 / `kill` / `pkill` / 长多行内联 heredoc（复杂脚本拆独立短 `.mjs`）。
5. **地基 / 动态件 / 布料 / 水体 / 门禁五大防坑**：
   - **地基 Y 偏移**：下移 `-grade * vs` 时必须直接平移 `handle.object3D.buffers[i].positions[k + 1]`（切勿遍历 `handle.buffers` 或 `traverse`），同步更新 `buf.bounds` / `object3D.bounds`，置 `handle.groundOffsetY = 0`，并在自检里断言 LOD0/LOD1 的 `Math.abs(bufMinY - handle.bounds.min.y) < 0.01`。
   - **动态件 `kineticParts`**：**严禁**放纯元数据对象（如 `{ id, kind, position, speed }`）；只有存在真实可动子节点时才写合法 `{ node, mode, axis, pivot }`，否则一律放到 `handle.kineticMetadata` 且令 `handle.kineticParts = []`。
   - **布料 `clothParts`**：`pin` 仅允许 `'top'` 或 `'left'`（禁写 `'none'`）。
   - **水体与烟道**：建筑/水景禁烘焙静态水体体素，仅刻干砌石腔并在 `spec.waterBasin` 登记精确 `floorY` / `rimY` / 出水口坐标（若当前仓库已有 Turn 14 `WaterLayout` 且属于非建筑水景，可同时附带校验通过的 `waterLayout`）；炉灶/窑/锻炉/烟囱留真贯通烟道并登记 `facilities.hearths` / `atomicSpec`。
   - **门禁路径**：每波跑 `node scripts/engineering/check-copy-and-ip.mjs --strict` 与 `node scripts/engineering/check-astra-standards.mjs --strict`（0 错 0 警告，零空格中点 `' \u00b7 '`、零 emoji），并在 `handle` 上挂齐 `spec`（含 `voxelSizeMeters` 与 `grade`）、`facadePlan`、`interiorMeta`。

---

## 第一阶段：历史建筑精雕 `LA28–LA33`（60 栋，Skill 15）

### 特别尺度约束（`LA28` 的 6 栋 `c7_town_*`）
- 这 6 栋是 `pack_c7_territory_town_building_kits` 的最后 6 栋（补齐 30/30）。为满足 `W8-B6-06` 升级线占地面积单调性（`T3 >= T2`），请在雕刻时确保：
  - `c7_town_lord_manor_t3` 占地面积 `>= 90 m²`（略大于 `t1` `85.6` / `t2` `81.8`）
  - `c7_town_tavern_t3` 占地面积 `>= 110 m²`（略大于 `t1` `106.8` / `t2` `98.1`）
  - `c7_town_guild_t3` 占地面积 `>= 88 m²`（略大于 `t1` `82.3` / `t2` `66.9`）
  - `c7_town_market_arcade_t3` 占地面积 `>= 115 m²`（略大于 `t2` `109.6`）
  - `c7_town_defense_barbican_t2` 占地面积 `>= 60 m²`（略大于 `t1` `49.9` / `beacontower` `48.0`）
  - `c7_town_housing_rowhouse_t2` 占地面积 `>= 95 m²` 且 `<= 128 m²`（介于 `t1` `85.5` 与 `t3` `130.0` 之间）

### 大包 1：`session2-LA28-30-30b.zip`（30 栋：`LA28 + LA29 + LA30`）
- **LA28（10 栋）**
  - `src/content/packs/settlement_layouts/territory_town_building_kits/`（`pack_c7_territory_town_building_kits`，6）：`c7_town_defense_barbican_t2`, `c7_town_guild_t3`, `c7_town_housing_rowhouse_t2`, `c7_town_lord_manor_t3`, `c7_town_market_arcade_t3`, `c7_town_tavern_t3`
  - `src/content/packs/buildings_rural/`（`pack_c1_buildings_rural_massing`，4）：`c1_rural_mistfen_reed_herb_drying_yard`, `c5_rur_beekeeper_lavender_apiary_cottage`, `c5_rur_carpenter_sawhorse_joinery`, `c5_rur_forester_antler_trophy_cabin`
- **LA29（10 栋）**
  - `src/content/packs/buildings_rural/`（`pack_c1_buildings_rural_massing`，5）：`c5_rur_hillside_shepherd_stonecroft`, `c5_rur_lakeside_angler_net_boathouse`, `c5_rur_orchard_cider_press_barn`, `c5_rur_stilted_timber_granary`, `c5_rur_waterwheel_grain_mill`
  - `src/content/packs/buildings_rural/farmlands_pastures_and_fences/`（`pack_c10_farmlands_pastures_and_fences`，2）：`c10_frm_timber_water_windmill`, `c10_frm_tool_thatch_shed`
  - `src/content/packs/cultures/seasonal_festivals_and_fairs/`（`pack_c8_seasonal_festivals_and_fairs`，3）：`c8_fest_autumn_pumpkin_arcade`, `c8_fest_spring_bunting_gate`, `c8_fest_summer_lantern_pier`
- **LA30（10 栋）**
  - `src/content/packs/cultures/seasonal_festivals_and_fairs/`（`pack_c8_seasonal_festivals_and_fairs`，1）：`c8_fest_winter_solstice_pavilion`
  - `src/content/packs/biomes/ancient_ruins_and_shrines/`（`pack_c10_ancient_ruins_and_shrines`，8）：`c10_run_castle_turret_ruin`, `c10_run_dwarven_furnace_ruin`, `c10_run_half_collapsed_cloister`, `c10_run_moss_roof_prayer_pavilion`, `c10_run_rusted_winch_gatehouse`, `c10_run_summit_brass_observatory`, `c10_run_sunken_stairwell_mouth`, `c10_run_vine_broken_belfry`
  - `src/content/packs/cultures/neutral_astral_monastic_order/`（`pack_c3_culture_astral_monastic_order`，1）：`c3_as_bld_alabaster_zenith_observatory`

> **ZIP 里程碑 1**：`LA28–LA30` 全部 30 栋验真后，合并打成 **`session2-LA28-30-30b.zip`** 并展示 1 张下载卡片，**立刻继续下一段，不停顿**。

### 大包 2：`session2-LA31-33-30b.zip`（30 栋：`LA31 + LA32 + LA33`）
- **LA31（10 栋）**
  - `src/content/packs/cultures/neutral_astral_monastic_order/`（`pack_c3_culture_astral_monastic_order`，1）：`c3_as_bld_starfall_vellum_cloister_library`
  - `src/content/packs/cultures/neutral_clockwork_relic_expedition/`（`pack_c3_culture_clockwork_relic_expedition`，2）：`c3_cw_bld_pendulum_chronometer_bellhouse`, `c3_cw_bld_skylight_truss_drafting_hall`
  - `src/content/packs/cultures/commonwealth_copperanvil/`（`pack_c3_culture_commonwealth_copperanvil`，2）：`c3_ca_bld_geothermal_malt_brewhouse`, `c3_ca_bld_stepped_gable_assay_guildhall`
  - `src/content/packs/cultures/concord_emerald_bough/`（`pack_c3_culture_concord_emerald_bough`，2）：`c3_eb_bld_canopy_herb_tea_house`, `c3_eb_bld_heartwood_moonwell_pavilion`
  - `src/content/packs/cultures/kingdom_greyharbor_south/`（`pack_c3_culture_greyharbor_south`，2）：`c3_gh_bld_coral_arcade_customs_house`, `c3_gh_bld_shiprib_cantilever_sailor_inn`
  - `src/content/packs/cultures/kingdom_morningstar/`（`pack_c3_culture_kingdom_morningstar`，1）：`c3_ms_bld_abbey_meadery_cloister`
- **LA32（10 栋）**
  - `src/content/packs/cultures/kingdom_morningstar/`（`pack_c3_culture_kingdom_morningstar`，1）：`c3_ms_bld_griffin_chancery_manor`
  - `src/content/packs/cultures/marches_ironthorn/`（`pack_c3_culture_marches_ironthorn`，2）：`c3_it_bld_crenellated_signal_watchhouse`, `c3_it_bld_smoked_larch_pelt_storehouse`
  - `src/content/packs/cultures/neutral_mistfen_apothecary_coven/`（`pack_c3_culture_mistfen_apothecary_coven`，2）：`c3_mf_bld_indigo_dyeworks_drying_pavilion`, `c3_mf_bld_stilted_bamboo_apothecary_hall`
  - `src/content/packs/cultures/pelagic_eight_isles/`（`pack_c3_culture_pelagic_eight_isles`，2）：`c3_pi_bld_obsidian_coral_navigator_shrine`, `c3_pi_bld_palm_thatch_pearl_diver_lodge`
  - `src/content/packs/cultures/neutral_steppe_nomad_khanate/`（`pack_c3_culture_steppe_nomad_khanate`，2）：`c3_sk_bld_falconer_relay_horse_station`, `c3_sk_bld_golden_horn_council_pavilion`
  - `src/content/packs/cultures/astral_order_scriptorium_sanctuary/`（`pack_c4_culture_astral_order_scriptorium_sanctuary`，1）：`c4_as_bld_celestial_sundial_scriptorium`
- **LA33（10 栋）**
  - `src/content/packs/cultures/astral_order_scriptorium_sanctuary/`（`pack_c4_culture_astral_order_scriptorium_sanctuary`，1）：`c4_as_lab_starfall_resonator_vault`
  - `src/content/packs/cultures/clockwork_grand_orrery_foundry/`（`pack_c4_culture_clockwork_grand_orrery_foundry`，2）：`c4_cw_bld_grand_brass_orrery_rotunda`, `c4_cw_prem_chronometer_lens_tinker_shop`
  - `src/content/packs/cultures/copperanvil_deepforge_railworks/`（`pack_c4_culture_copperanvil_deepforge_railworks`，2）：`c4_ca_bld_blast_furnace_trip_hammer_foundry`, `c4_ca_lab_minecart_turntable_switchhouse`
  - `src/content/packs/cultures/emerald_bough_starlight_sanctum/`（`pack_c4_culture_emerald_bough_starlight_sanctum`，2）：`c4_eb_bld_silverloom_brocade_atelier`, `c4_eb_prem_moonpetal_perfumery_boutique`
  - `src/content/packs/cultures/greyharbor_shipyard_admiralty/`（`pack_c4_culture_greyharbor_shipyard_admiralty`，2）：`c4_gh_bld_drydock_gantry_ropewalk_shed`, `c4_gh_bld_maritime_prize_auction_rotunda`
  - `src/content/packs/cultures/ironthorn_frostpass_garrison/`（`pack_c4_culture_ironthorn_frostpass_garrison`，1）：`c4_it_bld_frostpass_portcullis_tollgate`

> **ZIP 里程碑 2**：`LA31–LA33` 全部 30 栋验真后，合并打成 **`session2-LA31-33-30b.zip`** 并展示 1 张下载卡片，**立刻进入第二阶段，不停顿**。

---

## 第二阶段：非食物原子拆件与交互端口 `AT2-01..AT2-09`（88 件，Skill 16 + 18）
- 依据 `docs/voxel_v3_skills/16_ATOMIC_ASSETS_AND_INTERACTION_PORTS.md`：空架/箱柜/工作台/货摊与可取放物品解耦，补齐纯数据 `atomicSpec`（20 类标准端口）与 `surfaceTopY` / 关节储物 / LOD 校验；按新独立文件 `at2_XX_<short>.js` + `at2_XX_routing_manifest.json` + `docs/voxel_v3/at2_XX_evidence/` 交付，**0 改动已有 tracked 文件**。

- **AT2-01（10 件）**
  - `src/content/packs/furnishings/isekai_slow_life_homestead/`（`pack_c6_isekai_slow_life_homestead`，10）：`c6_home_beeswax_candle_bench`, `c6_home_brewing_oak_cask`, `c6_home_carpenter_planing_bench`, `c6_home_compost_ferment_bin`, `c6_home_copper_alembic_still`, `c6_home_courtyard_wood_swing`, `c6_home_gabled_wood_beehive`, `c6_home_glass_greenhouse`, `c6_home_hemp_clothesline_rack`, `c6_home_herb_drying_rack`
- **AT2-02（10 件）**
  - `src/content/packs/furnishings/isekai_slow_life_homestead/`（`pack_c6_isekai_slow_life_homestead`，10）：`c6_home_herb_wood_planter`, `c6_home_hide_stretching_frame`, `c6_home_indigo_dye_stone_vat`, `c6_home_lakeside_fishing_dock`, `c6_home_live_fish_tub`, `c6_home_net_drying_rack`, `c6_home_patio_tea_table`, `c6_home_rattan_rocking_chair`, `c6_home_stone_flour_quern`, `c6_home_treadle_weaving_loom`
- **AT2-03（10 件）**
  - `src/content/packs/furnishings/isekai_slow_life_homestead/`（`pack_c6_isekai_slow_life_homestead`，4）：`c6_home_willow_fish_creel`, `c6_home_wood_chopping_block`, `c6_home_wood_milking_stand`, `c6_home_wool_shearing_table`
  - `src/content/packs/premises/interior_shops_and_guild_rooms/`（`pack_c8_interior_shops_and_guild_rooms`，6）：`c8_shop_furn_armor_fitting_stand`, `c8_shop_furn_blade_test_dummy`, `c8_shop_furn_bounty_payout_wicket`, `c8_shop_furn_bullion_assay_table`, `c8_shop_furn_bullion_grate_counter`, `c8_shop_furn_dough_proof_cabinet`

> **ZIP 里程碑**：`AT2-01..AT2-03`（30 件）验真后，合并打成 **`session2-AT2-01-03-30i.zip`** 并展示 1 张下载卡片，**立刻继续下一段，不停顿**。

- **AT2-04（10 件）**
  - `src/content/packs/premises/interior_shops_and_guild_rooms/`（`pack_c8_interior_shops_and_guild_rooms`，10）：`c8_shop_furn_guild_dossier_cabinet`, `c8_shop_furn_herb_drying_cabinet`, `c8_shop_furn_lute_chord_rack`, `c8_shop_furn_mortar_dosing_desk`, `c8_shop_furn_movable_type_press`, `c8_shop_furn_pawnbroker_high_desk`, `c8_shop_furn_pelt_stretcher_frame`, `c8_shop_furn_pitch_resonance_desk`, `c8_shop_furn_silk_bolt_rack`, `c8_shop_furn_specimen_glass_case`
- **AT2-05（10 件）**
  - `src/content/packs/premises/interior_shops_and_guild_rooms/`（`pack_c8_interior_shops_and_guild_rooms`，3）：`c8_shop_furn_stepped_book_wall`, `c8_shop_furn_tactical_sand_table`, `c8_shop_furn_tailor_cutting_table`
  - `src/content/packs/furnishings/hub_social_exhibits_and_life/`（`pack_c9_hub_social_exhibits_and_life`，7）：`c9_exh_artisan_crest_casket`, `c9_exh_attire_turntable_dais`, `c9_exh_auction_gavel_rostrum`, `c9_exh_bard_tip_coffer_stand`, `c9_exh_caravan_sample_wagon`, `c9_exh_carrier_dove_post_pillar`, `c9_exh_carved_twinblade_rack`
- **AT2-06（10 件）**
  - `src/content/packs/furnishings/hub_social_exhibits_and_life/`（`pack_c9_hub_social_exhibits_and_life`，10）：`c9_exh_deed_registry_desk`, `c9_exh_dockside_jib_hoist`, `c9_exh_draped_cloak_mannequin`, `c9_exh_four_realms_rate_board`, `c9_exh_grand_guild_bounty_board`, `c9_exh_miniature_estate_table`, `c9_exh_parasol_cafe_table_set`, `c9_exh_party_recruit_board`, `c9_exh_provenance_weapon_vitrine`, `c9_exh_velvet_relic_pedestal`

> **ZIP 里程碑**：`AT2-04..AT2-06`（30 件）验真后，合并打成 **`session2-AT2-04-06-30i.zip`** 并展示 1 张下载卡片，**立刻继续下一段，不停顿**。

- **AT2-07（10 件）**
  - `src/content/packs/maritime/carriages_ships_and_airships/`（`pack_c11_carriages_ships_and_airships`，7）：`c11_veh_arched_merchant_wagon`, `c11_veh_birch_carved_outing_cart`, `c11_veh_dwarven_armored_orecart`, `c11_veh_inland_flatbottom_grainbarge`, `c11_veh_painted_troupe_caravan`, `c11_veh_roving_potion_vending_cart`, `c11_veh_royal_ceremonial_skybarge`
  - `src/content/packs/cultures/greyharbor_shipyard_admiralty/`（`pack_c4_culture_greyharbor_shipyard_admiralty`，3）：`c4_gh_furn_auctioneer_gavel_rostrum_podium`, `c4_gh_furn_oak_rum_cask_cradle_rack`, `c4_gh_vessel_gilded_merchant_brigantine`
- **AT2-08（10 件）**
  - `src/content/packs/pets/wow_mounts_caravans_companions/`（`pack_c6_wow_mounts_caravans_companions`，3）：`c6_mnt_ironclad_supply_cart`, `c6_mnt_merchant_four_wheel_wagon`, `c6_mnt_snowfield_cargo_sled`
  - `src/content/packs/cultures/neutral_astral_monastic_order/`（`pack_c3_culture_astral_monastic_order`，2）：`c3_as_furn_armillary_astrologer_lectern`, `c3_as_furn_celestial_scroll_pigeonhole_rack`
  - `src/content/packs/cultures/neutral_steppe_nomad_khanate/`（`pack_c3_culture_steppe_nomad_khanate`，2）：`c3_sk_furn_carved_eagle_falcon_perch_chest`, `c3_sk_furn_madder_carpet_low_feast_table`
  - `src/content/packs/cultures/clockwork_grand_orrery_foundry/`（`pack_c4_culture_clockwork_grand_orrery_foundry`，2）：`c4_cw_furn_pedal_gear_precision_lathe`, `c4_cw_furn_punchcard_catalog_filing_chest`
  - `src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/`（`pack_c9_deepwell_secret_floors_and_bosses`，1）：`c9_dws_str_bronze_hydro_hatch`
- **AT2-09（8 件）**
  - `src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/`（`pack_c9_deepwell_secret_floors_and_bosses`，1）：`c9_dws_str_minecart_switch_turnout`
  - `src/content/packs/cultures/commonwealth_copperanvil/`（`pack_c3_culture_commonwealth_copperanvil`，1）：`c3_ca_furn_riveted_strongbox_vault_counter`
  - `src/content/packs/cultures/kingdom_greyharbor_south/`（`pack_c3_culture_greyharbor_south`，1）：`c3_gh_furn_mahogany_sextant_chart_table`
  - `src/content/packs/cultures/marches_ironthorn/`（`pack_c3_culture_marches_ironthorn`，1）：`c3_it_furn_ironbound_pine_feast_bench_table`
  - `src/content/packs/cultures/pelagic_eight_isles/`（`pack_c3_culture_pelagic_eight_isles`，1）：`c3_pi_furn_driftwood_pearl_barter_counter`
  - `src/content/packs/cultures/emerald_bough_starlight_sanctum/`（`pack_c4_culture_emerald_bough_starlight_sanctum`，1）：`c4_eb_furn_heartwood_jacquard_silk_loom`
  - `src/content/packs/cultures/morningstar_harvest_tourney/`（`pack_c4_culture_morningstar_harvest_tourney`，1）：`c4_ms_furn_heraldic_lance_armor_rack`
  - `src/content/packs/quests_factions/random_encounters_and_copy_audit/`（`pack_c6_random_encounters_and_copy_audit`，1）：`c6_enc_broken_axle_wagon`

> **ZIP 里程碑**：`AT2-07..AT2-09`（28 件）验真后，合并打成 **`session2-AT2-07-09-28i.zip`** 并展示 1 张下载卡片，至此 Session 2 全部清单完结！


请从 `LA28` 开始一直跑到 `AT2-09` 全部完成！
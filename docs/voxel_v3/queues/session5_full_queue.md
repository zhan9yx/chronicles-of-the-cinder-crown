# Session 5（5-独立生物族群专场）全量连续队列（共 78 件：30 水景 + 32 炉膛机械 + 16 植被奇观）

> 使用时机：等当前在途 `LA19 + LA20 + LA27`（`session5-LA19-20-27-30b.zip`）完成后，确认模式为 **`Neon` / `Gemini Neon`**，一次性发给 **Session 5**。保留此前文件勿删。
> 注：`exemplar_arcade`（`dev_gallery_study`）属于画廊样板模块（在 `src/dev/` 或 `src/world/`），不交云端资产包队列，由本地单独处理。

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

## 第一阶段：非建筑 3D 程序化水景 `WT-01..WT-03`（30 件，Skill 09 + Turn 14）
- 禁烘焙静态水体体素；刻真实干砌石腔并在 `spec.waterBasin` 登记精确 `floorY` / `rimY` / 出水口坐标（确保落点在池内且有合理 `freeboard`）。按 `wt_XX_<short>.js` + manifest + evidence 交付，0 改动已有 tracked 文件。

- **WT-01（10 件）**
  - `src/content/packs/biomes/`（`pack_c1_biomes_surface_wonders`，2）：`c1_biome_autumn_pothole_cascade_gorge`, `c1_biome_saltflat_mirror_prism_basin`
  - `src/content/packs/flora/alpine_snow_and_highland_flora/`（`pack_c10_alpine_snow_and_highland_flora`，1）：`c10_alp_frozen_cascade_brook_rock`
  - `src/content/packs/maritime/coastal_saltmarsh_and_reefs/`（`pack_c10_coastal_saltmarsh_and_reefs`，1）：`c10_cst_brine_settling_basin`
  - `src/content/packs/buildings_rural/farmlands_pastures_and_fences/`（`pack_c10_farmlands_pastures_and_fences`，2）：`c10_frm_castiron_lever_pump_well`, `c10_frm_clay_rainwater_cistern`
  - `src/content/packs/settlement_layouts/roads_bridges_and_waystations/`（`pack_c10_roads_bridges_and_waystations`，2）：`c10_rdw_field_diversion_sluice`, `c10_rdw_roadside_horse_trough`
  - `src/content/packs/subterranean/underdark_fungi_and_crystals/`（`pack_c10_underdark_fungi_and_crystals`，1）：`c10_udk_karst_echo_lotus_basin`
  - `src/content/packs/furnishings/urban_streets_lanterns_and_clutter/`（`pack_c10_urban_streets_lanterns_and_clutter`，1）：`c10_urb_octagonal_water_basin`
- **WT-02（10 件）**
  - `src/content/packs/furnishings/urban_streets_lanterns_and_clutter/`（`pack_c10_urban_streets_lanterns_and_clutter`，1）：`c10_urb_windlass_street_well`
  - `src/content/packs/premises/artisan_workshops_and_machines/`（`pack_c11_artisan_workshops_and_machines`，1）：`c11_mch_quench_fume_hood_trough`
  - `src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/`（`pack_c11_deepwell_traps_puzzles_and_camps`，1）：`c11_trp_dual_level_sluice_lock`
  - `src/content/packs/cultures/copperanvil_deepforge_railworks/`（`pack_c4_culture_copperanvil_deepforge_railworks`，1）：`c4_ca_furn_basalt_quenching_oil_trough`
  - `src/content/packs/furnishings/`（`pack_c1_furnishings_interior_fixtures`，1）：`c5_furn_inn_copper_washbasin_mirror_vanity`
  - `src/content/packs/quests_factions/random_encounters_and_copy_audit/`（`pack_c6_random_encounters_and_copy_audit`，1）：`c6_enc_old_well_rumble`
  - `src/content/packs/furnishings/isekai_slow_life_homestead/`（`pack_c6_isekai_slow_life_homestead`，2）：`c6_home_bluestone_water_trough`, `c6_home_hay_feeding_trough`
  - `src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/`（`pack_c7_deepwell_biomes_and_living_npcs`，2）：`c7_dw_clockwork_sluice_floodgate`, `c7_dw_weathered_wellhead_steps`
- **WT-03（10 件）**
  - `src/content/packs/labyrinth_structures/deepwell_boss_arenas_and_relics/`（`pack_c8_deepwell_boss_arenas_and_relics`，2）：`c8_dwb_mech_magma_spillway_trough`, `c8_dwb_mech_miasma_exhaust_sluice`
  - `src/content/packs/fauna/ranch_livestock_pets_and_coops/`（`pack_c8_ranch_livestock_pets_and_coops`，1）：`c8_rnch_long_timber_water_trough`
  - `src/content/packs/settlement_layouts/living_town_streets_and_squares/`（`pack_c8_living_town_streets_and_squares`，1）：`c8_str_stepped_stone_well`
  - `src/content/packs/biomes/rare_encounter_clue_sites/`（`pack_c9_rare_encounter_clue_sites`，2）：`c9_clu_red_cord_sealed_well`, `c9_clu_submerged_bronze_sluice`
  - `src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/`（`pack_c9_deepwell_secret_floors_and_bosses`，2）：`c9_dws_str_broken_chain_zipline_well`, `c9_dws_str_darkriver_siphon_sluice`
  - `src/content/packs/furnishings/hub_social_exhibits_and_life/`（`pack_c9_hub_social_exhibits_and_life`，2）：`c9_exh_carved_compass_fountain`, `c9_exh_stone_dove_water_basin`

> **ZIP 里程碑 1**：`WT-01..WT-03` 全部 30 件验真后，合并打成 **`session5-WT01-03-30i.zip`** 并展示 1 张下载卡片，**立刻进入第二阶段，不停顿**。

---

## 第二阶段：非建筑炉膛烟道与机械端口 `HM-01..HM-04`（32 件，Skill 09 + 16 + Turn 14）
- 炉灶/壁炉/锻炉/面包窑留真贯通烟道并登记 `facilities.hearths` / `atomicSpec`；明轮船/升降梯/水车/机械件仅在存在真实可动子节点时写合法 `kineticParts`（否则放 `kineticMetadata`）并补 `FeaturePorts` / `atomicSpec`。按 `hm_XX_<short>.js` + manifest + evidence 交付，0 改动已有 tracked 文件。

- **HM-01（10 件）**
  - `src/content/packs/furnishings/`（`pack_c1_furnishings_interior_fixtures`，3）：`c1_furn_dwarven_bellows_forge_anvil`, `c1_furn_masonry_copperpot_cooking_hearth`, `c1_furn_roasting_spit_tavern_hearth`
  - `src/content/packs/maritime/coastal_saltmarsh_and_reefs/`（`pack_c10_coastal_saltmarsh_and_reefs`，2）：`c10_cst_brine_lift_windwheel`, `c10_cst_ironpan_salt_hearth`
  - `src/content/packs/settlement_layouts/roads_bridges_and_waystations/`（`pack_c10_roads_bridges_and_waystations`，1）：`c10_rdw_mountain_windbreak_hearth`
  - `src/content/packs/premises/artisan_workshops_and_machines/`（`pack_c11_artisan_workshops_and_machines`，4）：`c11_mch_malt_roast_stir_kiln`, `c11_mch_redbrick_glass_kiln`, `c11_mch_twin_gear_bellows_forge`, `c11_mch_water_drop_forge_hammer`
- **HM-02（10 件）**
  - `src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/`（`pack_c11_deepwell_traps_puzzles_and_camps`，1）：`c11_trp_portable_whetstone_forge`
  - `src/content/packs/maritime/carriages_ships_and_airships/`（`pack_c11_carriages_ships_and_airships`，1）：`c11_veh_steam_paddlewheel_riverboat`
  - `src/content/packs/quests_factions/`（`pack_c2_quests_factions_contracts`，2）：`c2_qf_quest_astral_clockwork_eclipse_orrery`, `c2_qf_staff_hearth_monster_cook_bram`
  - `src/content/packs/maritime/`（`pack_c2_maritime_vessels_islands`，1）：`c2_sea_vessel_copperanvil_paddlewheel_ironclad`
  - `src/content/packs/cultures/kingdom_morningstar/`（`pack_c3_culture_kingdom_morningstar`，1）：`c3_ms_furn_stained_heraldic_hearth`
  - `src/content/packs/cultures/ironthorn_frostpass_garrison/`（`pack_c4_culture_ironthorn_frostpass_garrison`，1）：`c4_it_furn_castiron_potbelly_coal_stove`
  - `src/content/packs/cultures/morningstar_harvest_tourney/`（`pack_c4_culture_morningstar_harvest_tourney`，1）：`c4_ms_furn_brick_dome_bread_oven`
  - `src/content/packs/cultures/steppe_naadam_caravan_bazaar/`（`pack_c4_culture_steppe_naadam_caravan_bazaar`，1）：`c4_sk_furn_argal_iron_tea_hearth_brazier`
  - `src/content/packs/furnishings/`（`pack_c1_furnishings_interior_fixtures`，1）：`c5_furn_masonry_fireplace_irons_log_basket`
- **HM-03（10 件）**
  - `src/content/packs/furnishings/`（`pack_c1_furnishings_interior_fixtures`，1）：`c5_furn_smithy_leather_bellows_coal_forge`
  - `src/content/packs/furnishings/isekai_slow_life_homestead/`（`pack_c6_isekai_slow_life_homestead`，3）：`c6_home_brick_wood_pottery_kiln`, `c6_home_hearthside_bookcase`, `c6_home_sugar_iron_cauldron_stove`
  - `src/content/packs/cultures/seasonal_festivals_and_fairs/`（`pack_c8_seasonal_festivals_and_fairs`，2）：`c8_fest_summer_bonfire_dance_arena`, `c8_fest_winter_hot_porridge_shed`
  - `src/content/packs/biomes/random_biome_landmarks/`（`pack_c8_random_biome_landmarks`，1）：`c8_lnd_rotted_dam_waterwheel`
  - `src/content/packs/premises/interior_shops_and_guild_rooms/`（`pack_c8_interior_shops_and_guild_rooms`，1）：`c8_shop_furn_brick_bread_oven`
  - `src/content/packs/settlement_layouts/living_town_streets_and_squares/`（`pack_c8_living_town_streets_and_squares`，1）：`c8_str_flatbread_soup_stall`
  - `src/content/packs/biomes/rare_encounter_clue_sites/`（`pack_c9_rare_encounter_clue_sites`，1）：`c9_clu_warm_unattended_hearth`
- **HM-04（2 件）**
  - `src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/`（`pack_c9_deepwell_secret_floors_and_bosses`，1）：`c9_dws_str_counterweight_secret_lift`
  - `src/content/packs/furnishings/hub_social_exhibits_and_life/`（`pack_c9_hub_social_exhibits_and_life`，1）：`c9_exh_charcoal_chestnut_cart`

> **ZIP 里程碑 2**：`HM-01..HM-04` 全部 32 件验真后，合并打成 **`session5-HM01-04-32i.zip`** 并展示 1 张下载卡片，**立刻进入第三阶段，不停顿**。

---

## 第三阶段：参数化植被与地貌奇观 `FW-01..FW-02`（16 件，Skill 05 + Turn 14）
- 针对 Batch 1 生态贴坡/浮叶/换种变化与奇观水盘/尺度复核，严禁换色凑变种。按 `fw_XX_<short>.js` + manifest + evidence 交付，0 改动已有 tracked 文件。

- **FW-01（8 件）**
  - `src/content/packs/biomes/`（`pack_c1_biomes_surface_wonders`，4）：`c1_biome_clockwork_ruststone_aqueduct_gorge`, `c1_biome_greyharbor_tidal_coral_arch`, `c1_biome_steppe_ochre_yardang_mesa`, `c5_bio_brook_stepping_stones_driftwood`
  - `src/content/packs/flora/`（`pack_c1_flora_instanced_botany`，2）：`c1_flora_autumn_crimson_maple_tree`, `c5_flr_hollow_fallen_log_bracket_fungi`
  - `src/content/packs/flora/alpine_snow_and_highland_flora/`（`pack_c10_alpine_snow_and_highland_flora`，2）：`c10_alp_crevice_snow_lotus`, `c10_alp_hotspring_steam_pool`
- **FW-02（8 件）**
  - `src/content/packs/flora/`（`pack_c1_flora_instanced_botany`，5）：`c5_flr_mossy_buttress_ancient_stump`, `c5_flr_pond_lotus_leaf_bloom_patch`, `c5_flr_streamside_cattail_reed_bed`, `c5_flr_wild_blackberry_bramble_hedge`, `c5_flr_winter_rime_snow_spruce`
  - `src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/`（`pack_c7_deepwell_biomes_and_living_npcs`，1）：`c7_dw_dark_river_ferry_crossing`
  - `src/content/packs/biomes/random_biome_landmarks/`（`pack_c8_random_biome_landmarks`，2）：`c8_lnd_moss_hotspring_pool`, `c8_lnd_twin_falls_echo_pool`

> **ZIP 里程碑 3**：`FW-01..FW-02` 全部 16 件验真后，合并打成 **`session5-FW01-02-16i.zip`** 并展示 1 张下载卡片，至此 Session 5 全部清单完结！

请从 `WT-01` 开始一直跑到 `FW-02` 全部完成！
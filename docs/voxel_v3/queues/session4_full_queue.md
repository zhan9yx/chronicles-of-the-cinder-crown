# Session 4（4-LA01十栋大建筑精雕）全量连续队列（共 151 件：63 栋建筑 + 88 件非食物原子拆件）

> 使用时机：等当前在途 `LA24–LA26`（`session4-LA24-26-30b.zip`）完成后，确认模式为 **`Neon` / `Gemini Neon`**，一次性发给 **Session 4**。保留此前已生成的 `LA24–LA26` 文件勿删。
> **与 Session 2 零冲突**：所涉 `packId` 与 `entry.id` 全部互斥。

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

## 第一阶段：历史建筑精雕 `LA34–LA40`（63 栋，Skill 15 — 跑完即全库 393/393 建筑收官！）

### 大包 1：`session4-LA34-36-30b.zip`（30 栋：`LA34 + LA35 + LA36`）
- **LA34（10 栋）**
  - `src/content/packs/cultures/ironthorn_frostpass_garrison/`（`pack_c4_culture_ironthorn_frostpass_garrison`，1）：`c4_it_bld_timber_hotspring_bath_barracks`
  - `src/content/packs/cultures/mistfen_spore_alchemists_market/`（`pack_c4_culture_mistfen_spore_alchemists_market`，2）：`c4_mf_bld_floating_bamboo_herb_bazaar`, `c4_mf_prem_alembic_elixir_apothecarion`
  - `src/content/packs/cultures/morningstar_harvest_tourney/`（`pack_c4_culture_morningstar_harvest_tourney`，2）：`c4_ms_bld_royal_jousting_grandstand_pavilion`, `c4_ms_prem_sunwheat_bakery_teahouse`
  - `src/content/packs/cultures/pelagic_coral_sanctuary_regatta/`（`pack_c4_culture_pelagic_coral_sanctuary_regatta`，2）：`c4_pi_bld_basalt_tidal_pearl_workshop`, `c4_pi_bld_canoehouse_outrigger_boathall`
  - `src/content/packs/cultures/steppe_naadam_caravan_bazaar/`（`pack_c4_culture_steppe_naadam_caravan_bazaar`，2）：`c4_sk_bld_caravan_camel_wool_exchange`, `c4_sk_prem_feltweaver_saddle_yurt_shop`
  - `src/content/packs/labyrinth_structures/`（`pack_c1_labyrinth_structures_enclaves`，1）：`c1_lab_aquifer_crystal_survey_shelter`
- **LA35（10 栋）**
  - `src/content/packs/labyrinth_structures/`（`pack_c1_labyrinth_structures_enclaves`，10）：`c1_lab_dwarven_runic_ward_stone_lodge`, `c1_lab_enclave_deep_forge_rail_outpost`, `c1_lab_enclave_shadow_caravan_delver_camp`, `c1_lab_enclave_sporelight_myconid_wharf`, `c1_lab_enclave_sunken_crown_cistern_ward`, `c1_lab_golden_country_hearth_farmhouse`, `c1_lab_karst_river_stonewheel_watermill`, `c1_lab_monster_chef_ironpot_safehouse`, `c1_lab_obsidian_geothermal_forge_hut`, `c1_lab_orcish_subterranean_granary_cabin`
- **LA36（10 栋）**
  - `src/content/packs/labyrinth_structures/`（`pack_c1_labyrinth_structures_enclaves`，1）：`c1_lab_sunken_stone_timber_cottage`
  - `src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/`（`pack_c11_deepwell_traps_puzzles_and_camps`，5）：`c11_trp_biolume_spore_safe_lodge`, `c11_trp_geode_ward_timber_cabin`, `c11_trp_icecavern_stove_felt_tent`, `c11_trp_magma_shield_basalt_shelter`, `c11_trp_moss_stone_refuge_hut`
  - `src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/`（`pack_c6_labyrinth_floors_and_ff_crystals`，4）：`c6_lab_boss_bronze_gate`, `c6_lab_campfire_supply_niche`, `c6_lab_portcullis_lift_gate`, `c6_lab_relief_vault_corridor`

> **ZIP 里程碑 1**：`LA34–LA36` 全部 30 栋验真后，合并打成 **`session4-LA34-36-30b.zip`** 并展示 1 张下载卡片，**立刻继续下一段，不停顿**。

### 大包 2：`session4-LA37-40-33b.zip`（33 栋：`LA37 + LA38 + LA39 + LA40`）
- **LA37（10 栋）**
  - `src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/`（`pack_c6_labyrinth_floors_and_ff_crystals`，1）：`c6_lab_safehouse_ward_stele`
  - `src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/`（`pack_c7_deepwell_biomes_and_living_npcs`，6）：`c7_dw_camp_adit_supply_hearth`, `c7_dw_camp_cliff_lee_shelter`, `c7_dw_camp_dark_river_boatyard`, `c7_dw_camp_glowmoss_apothecary`, `c7_dw_camp_outpost_pavilion`, `c7_dw_camp_winch_cage_station`
  - `src/content/packs/labyrinth_structures/deepwell_boss_arenas_and_relics/`（`pack_c8_deepwell_boss_arenas_and_relics`，3）：`c8_dwb_mech_cable_drawbridge_pier`, `c8_dwb_mech_centennial_throne_dais`, `c8_dwb_mech_hydro_floodgate_arch`
- **LA38（10 栋）**
  - `src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/`（`pack_c9_deepwell_secret_floors_and_bosses`，10）：`c9_dws_enc_abyss_echo_organ_chapel`, `c9_dws_enc_alchemist_hermetic_cellar`, `c9_dws_enc_blind_smith_forgehut`, `c9_dws_enc_cliffwall_cantilever_lodge`, `c9_dws_enc_darkriver_skiff_wharfhouse`, `c9_dws_enc_expedition_memorial_camp`, `c9_dws_enc_geode_scriptorium_vault`, `c9_dws_enc_glowspring_rest_pavilion`, `c9_dws_enc_lost_miner_stonehut`, `c9_dws_enc_myconid_grove_bazaar`
- **LA39（10 栋）**
  - `src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/`（`pack_c9_deepwell_secret_floors_and_bosses`，10）：`c9_dws_enc_sanctum_bronze_vaulthouse`, `c9_dws_enc_subterranean_moss_conservatory`, `c9_dws_enc_thermal_steam_dryingshed`, `c9_dws_enc_warden_refuge_sanctum`, `c9_dws_str_biolume_moss_stair`, `c9_dws_str_deep_vent_ladder_shaft`, `c9_dws_str_echo_resonance_seal_pillar`, `c9_dws_str_fissure_glimmer_door`, `c9_dws_str_inverted_spire_span`, `c9_dws_str_precursor_wayfinder_stele`
- **LA40（3 栋）**
  - `src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/`（`pack_c9_deepwell_secret_floors_and_bosses`，3）：`c9_dws_str_runic_pivot_stonewall`, `c9_dws_str_stalactite_curtain_arch`, `c9_dws_str_star_refraction_plinth`

> **ZIP 里程碑 2**：`LA37–LA40` 全部 33 栋验真后，合并打成 **`session4-LA37-40-33b.zip`** 并展示 1 张下载卡片，**立刻进入第二阶段，不停顿**。

---

## 第二阶段：非食物原子拆件与交互端口 `AT4-01..AT4-09`（88 件，Skill 16 + 18）
- 依据 `docs/voxel_v3_skills/16_ATOMIC_ASSETS_AND_INTERACTION_PORTS.md`：空架/箱柜/工作台/货摊与可取放物品解耦，补齐纯数据 `atomicSpec`（20 类标准端口）与 `surfaceTopY` / 关节储物 / LOD 校验；按新独立文件 `at4_XX_<short>.js` + `at4_XX_routing_manifest.json` + `docs/voxel_v3/at4_XX_evidence/` 交付，**0 改动已有 tracked 文件**。

- **AT4-01（10 件）**
  - `src/content/packs/furnishings/`（`pack_c1_furnishings_interior_fixtures`，10）：`c1_furn_apothecary_herb_drawer_cabinet`, `c1_furn_clockwork_alchemical_workbench`, `c1_furn_ironwood_riveted_bar_counter`, `c1_furn_mithril_clasped_camphor_chest`, `c1_furn_oak_abacus_shop_counter`, `c1_furn_octagonal_oak_ale_cask_rack`, `c1_furn_tiered_curio_display_shelf`, `c1_furn_trestle_feast_dining_table`, `c5_furn_alchemist_alembic_rainbow_vials_bench`, `c5_furn_apothecary_rafter_herb_drying_frame`
- **AT4-02（10 件）**
  - `src/content/packs/furnishings/`（`pack_c1_furnishings_interior_fixtures`，10）：`c5_furn_bakery_tiered_pastry_cooling_rack`, `c5_furn_entryway_cloak_lantern_boot_bench`, `c5_furn_guild_abacus_ledger_teller_counter`, `c5_furn_heraldic_tapestry_polearm_rack`, `c5_furn_kitchen_hanging_copper_pans_hutch`, `c5_furn_larder_waxed_cheese_cured_ham_rack`, `c5_furn_navigator_octagonal_globe_chart_chest`, `c5_furn_scholar_bookcase_scattered_scrolls`, `c5_furn_tailor_dressform_silk_bolts_table`, `c5_furn_tavern_double_cask_tankard_rack`
- **AT4-03（10 件）**
  - `src/content/packs/premises/artisan_workshops_and_machines/`（`pack_c11_artisan_workshops_and_machines`，10）：`c11_mch_bamboo_screen_paper_vat`, `c11_mch_cane_iron_roller_crusher`, `c11_mch_copper_wire_drawbench`, `c11_mch_four_vat_stepped_dyeworks`, `c11_mch_gem_cutting_water_bench`, `c11_mch_hand_crank_butter_churn`, `c11_mch_leadscrew_precision_lathe`, `c11_mch_leather_tanning_tumbler`, `c11_mch_luthier_steam_rib_bender`, `c11_mch_movable_lead_type_press`

> **ZIP 里程碑**：`AT4-01..AT4-03`（30 件）验真后，合并打成 **`session4-AT4-01-03-30i.zip`** 并展示 1 张下载卡片，**立刻继续下一段，不停顿**。

- **AT4-04（10 件）**
  - `src/content/packs/premises/artisan_workshops_and_machines/`（`pack_c11_artisan_workshops_and_machines`，9）：`c11_mch_oak_screw_wine_press`, `c11_mch_olive_stone_edge_press`, `c11_mch_pottery_kick_throw_wheel`, `c11_mch_sheet_metal_flattener`, `c11_mch_spice_wind_winnow_sifter`, `c11_mch_tailor_steam_press_board`, `c11_mch_treadle_shuttle_loom`, `c11_mch_two_tier_jacquard_loom`, `c11_mch_water_driven_rip_sawmill`
  - `src/content/packs/furnishings/urban_streets_lanterns_and_clutter/`（`pack_c10_urban_streets_lanterns_and_clutter`，1）：`c10_urb_bamboo_redfruit_stand`
- **AT4-05（10 件）**
  - `src/content/packs/furnishings/urban_streets_lanterns_and_clutter/`（`pack_c10_urban_streets_lanterns_and_clutter`，10）：`c10_urb_bootblack_footrest`, `c10_urb_burlap_grain_pallet`, `c10_urb_clayjar_pickle_counter`, `c10_urb_cloth_bolt_upright_rack`, `c10_urb_cobbler_repair_kitbox`, `c10_urb_ironband_street_bin`, `c10_urb_leaning_wall_ladder`, `c10_urb_oak_ale_cask_stack`, `c10_urb_rainwater_copper_vat`, `c10_urb_roped_cargo_crate_pile`
- **AT4-06（10 件）**
  - `src/content/packs/furnishings/urban_streets_lanterns_and_clutter/`（`pack_c10_urban_streets_lanterns_and_clutter`，7）：`c10_urb_salted_fish_drying_rack`, `c10_urb_slanted_veggie_stall`, `c10_urb_stepped_cap_notice_pillar`, `c10_urb_stoneslab_alley_bench`, `c10_urb_twowheel_plank_handcart`, `c10_urb_vented_bread_hamper`, `c10_urb_wicker_flower_basket`
  - `src/content/packs/settlement_layouts/living_town_streets_and_squares/`（`pack_c8_living_town_streets_and_squares`，3）：`c8_str_alley_clothesline_rack`, `c8_str_backalley_crate_pile`, `c8_str_cobbler_tinker_rig`

> **ZIP 里程碑**：`AT4-04..AT4-06`（30 件）验真后，合并打成 **`session4-AT4-04-06-30i.zip`** 并展示 1 张下载卡片，**立刻继续下一段，不停顿**。

- **AT4-07（10 件）**
  - `src/content/packs/settlement_layouts/living_town_streets_and_squares/`（`pack_c8_living_town_streets_and_squares`，5）：`c8_str_dawn_veggie_stalls`, `c8_str_firewood_stack_corner`, `c8_str_pottery_wicker_stall`, `c8_str_sloped_cellar_hatch`, `c8_str_used_book_curio_stall`
  - `src/content/packs/cultures/seasonal_festivals_and_fairs/`（`pack_c8_seasonal_festivals_and_fairs`，5）：`c8_fest_autumn_archery_hoop_stall`, `c8_fest_autumn_new_cask_tapping_bar`, `c8_fest_autumn_tasting_banquet_table`, `c8_fest_spring_flower_basket_stall`, `c8_fest_spring_tea_tasting_stall`
- **AT4-08（10 件）**
  - `src/content/packs/cultures/seasonal_festivals_and_fairs/`（`pack_c8_seasonal_festivals_and_fairs`，2）：`c8_fest_summer_iced_fruit_stall`, `c8_fest_summer_mask_bazaar_stall`
  - `src/content/packs/quests_factions/quest_bespoke_props/`（`pack_c12_quest_bespoke_props`，2）：`qst_splitjaw_overturned_cart`, `qst_white_falcon_dry_hold`
  - `src/content/packs/cultures/neutral_clockwork_relic_expedition/`（`pack_c3_culture_clockwork_relic_expedition`，2）：`c3_cw_furn_pulley_tilt_drafting_workbench`, `c3_cw_furn_relic_specimen_glass_vitrine`
  - `src/content/packs/cultures/astral_order_scriptorium_sanctuary/`（`pack_c4_culture_astral_order_scriptorium_sanctuary`，2）：`c4_as_furn_illuminated_vellum_copyist_desk`, `c4_as_furn_meteor_sand_clepsydra_stand`
  - `src/content/packs/cultures/mistfen_spore_alchemists_market/`（`pack_c4_culture_mistfen_spore_alchemists_market`，2）：`c4_mf_furn_copper_gourd_alembic_still`, `c4_mf_furn_hundred_herb_drawer_cabinet`
- **AT4-09（8 件）**
  - `src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/`（`pack_c11_deepwell_traps_puzzles_and_camps`，1）：`c11_trp_expedition_two_wheel_cart`
  - `src/content/packs/cultures/concord_emerald_bough/`（`pack_c3_culture_concord_emerald_bough`，1）：`c3_eb_furn_vine_inlaid_silk_display_rack`
  - `src/content/packs/cultures/kingdom_morningstar/`（`pack_c3_culture_kingdom_morningstar`，1）：`c3_ms_furn_royal_seal_oak_high_desk`
  - `src/content/packs/cultures/neutral_mistfen_apothecary_coven/`（`pack_c3_culture_mistfen_apothecary_coven`，1）：`c3_mf_furn_thirty_six_dye_vat_workbench`
  - `src/content/packs/cultures/copperanvil_deepforge_railworks/`（`pack_c4_culture_copperanvil_deepforge_railworks`，1）：`c4_ca_furn_double_horn_mithril_anvil_station`
  - `src/content/packs/cultures/ironthorn_frostpass_garrison/`（`pack_c4_culture_ironthorn_frostpass_garrison`，1）：`c4_it_furn_halberd_shield_armory_stand`
  - `src/content/packs/cultures/pelagic_coral_sanctuary_regatta/`（`pack_c4_culture_pelagic_coral_sanctuary_regatta`，1）：`c4_pi_furn_mother_of_pearl_inlay_bench`
  - `src/content/packs/buildings_civic/warfront_and_calamity_setpieces/`（`pack_c8_warfront_and_calamity_setpieces`，1）：`c8_war_defense_supply_wagon`

> **ZIP 里程碑**：`AT4-07..AT4-09`（28 件）验真后，合并打成 **`session4-AT4-07-09-28i.zip`** 并展示 1 张下载卡片，至此 Session 4 全部清单完结！


请从 `LA34` 开始一直跑到 `AT4-09` 全部完成！
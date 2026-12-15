# 100 包世界放置审计

基线为 `29a6bf7` 的 manifest、100 个模块实际导出的 2,661 个 V3 条目和 [双档扫描](FINAL_CALIBRATED_REMEDIATION_PLAN.md)。逐条核对 ID、类别、baseClass、用途及几何，13 件另有 [实拍对照](SEVEN_CAT_CALIBRATION_AUDIT.md)。没有逐件目检全库。下表每个包只列一次，最后一列用于快速找到样本。

**结论**　3 个整包共 57 件只保留展示与系统数据，9 个混合包再分流 93 件。剩余 2,511 件可以走实物路径，仍须按各自的几何、材质和交互结果验收。整包有升级项目即标 V32_HYBRID_UPGRADE，其他实物包标 KEEP_POLISH。分流优先于包级分类。必修列仅计 P0/P1 去重资产，能力字母见 [唯一派工表](SESSION2_FINAL_POLISH_DISPATCH.md)。

## 不得生成静态世界模型的条目

| 通道 | 件数 | 证据与处理 |
|---|---:|---|
| weather_fx | 18 | pack_c1_weather_curtains_volumetric 全 16 件，另有 c3_as_weather_zenith_meteor_mana_curtain 和 c4_eb_weather_moonblossom_pollen_drift。按区域、风向、粒径和浓度提交 GPU 粒子或雾场。 |
| water_weather_fx | 24 | pack_c7_water_cascade_weather_recipes 全包。水域、瀑布和天气配方供水面、落水、雾效驱动消费，岸石与喷泉池壁仍由实物包提供。 |
| avatar_expression | 17 | pack_c7_race_facial_expressions 全包。表情谱供角色脸部状态消费，不能在街道上生成独立表情模型。 |
| layout / polity_ui | 5 / 9 | pack_c1_settlement_layouts_landmarks 内 c1_settle_planner_* 交布局，c1_settle_polity_* 交政体与地图 UI。其余六件门楼、桥、栈桥、亭、灯塔和涌泉保留。 |
| story_data | 72 | 16 次随机遭遇、24 个深井人物事件、20 个深井委托、12 条公会记录。按 narrative 类别识别，任务运行时另绑定真实人物与线索。 |
| wardrobe_ui | 4 | c7_wzone_atlas_* 为穿戴区说明，保留同包其余衣物。 |
| marine_encounter | 1 | c2_sea_encounter_humpback_whale_spout_pod 是喷潮事件。用鲸群演员和喷雾触发，真实鲸体 c2_fauna_coastal_humpback_whale 仍派返修。 |

[WorldAssetPolicy](../../src/core/asset_runtime/WorldAssetPolicy.js) 是世界与扫描的共同判定入口。[PackWorldHydrator](../../src/world/PackWorldHydrator.js) 在建立原型前拒绝精确命中的禁放项，未知 ID 回退只选可放条目，任务克隆仍须精确匹配。画廊保留检视。此处只实现分流与拦截，未新增天气模拟、表情播放器或剧情系统。逐件去向见 [JSON](final_calibrated_remediation_schedule.json) 的 replacements，即使显式纳入 P2 也不得派工。

**容易误判的实物**　同样使用 SettlementLayoutPlannerBase 的 25 件其他条目包括合院、市场栈道、道路和水闸。按实际 ID 与用途保留。QuestChainGraphBase 等也用于实体告示板、蜡封家书和地标碑。职业小神龛、桌面沙盘、旗架、合约账本都有独立的实物陈列用途。禁止用基类或包名一刀切。新包若复用预览模型，先给策略补正反例，再开放世界放置。

## 全量清单

<!-- generated: v3-polish -->

V32_HYBRID_UPGRADE × 57，KEEP_POLISH × 40，ENGINE_SHADER_OR_DATA_REPLACE × 3。

| 包 | 主处置 | 总量 | 分流与去向 | 必修 | 混合能力 | 实物样本或分流示例 |
|---|---|---:|---|---:|---|---|
| pack_c1_biomes_surface_wonders | V32_HYBRID_UPGRADE | 20 | — | 5 | W | 星陨琉璃闪熔环形高地 |
| pack_c1_buildings_civic_landmarks | V32_HYBRID_UPGRADE | 20 | — | 20 | C G K M双塔圣殿 W | 冒险者公会铭牌总堂 |
| pack_c1_buildings_rural_massing | V32_HYBRID_UPGRADE | 20 | — | 20 | G K | 铜砧山麓炭窑T型石砌工舍 |
| pack_c1_flora_instanced_botany | KEEP_POLISH | 28 | — | 18 | — | 林间琥珀鸡油菌簇 |
| pack_c1_furnishings_interior_fixtures | V32_HYBRID_UPGRADE | 34 | — | 20 | A | 百草药斗琉璃展陈柜 |
| pack_c1_labyrinth_structures_enclaves | V32_HYBRID_UPGRADE | 12 | — | 12 | K | 冰晶蓄水层探险暖炉石舍 |
| pack_c1_premises_leasable_blueprints | V32_HYBRID_UPGRADE | 18 | — | 18 | C G | 星陨羊皮古籍装帧书斋 |
| pack_c1_settlement_layouts_landmarks | V32_HYBRID_UPGRADE | 20 | layout × 5，polity_ui × 9 | 6 | C G M宫门 W | 深水系缆橡木长栈桥与起重架 |
| pack_c1_subterranean_six_strata | KEEP_POLISH | 12 | — | 6 | — | 垂藤天井古石柱廊 |
| pack_c1_weather_curtains_volumetric | ENGINE_SHADER_OR_DATA_REPLACE | 16 | weather_fx × 16 | 0 | — | 星陨魔素极光升腾孢子幕 |
| pack_c10_alpine_snow_and_highland_flora | KEEP_POLISH | 32 | — | 14 | — | 蓝冰裂雪堆 |
| pack_c10_ambient_wildlife_and_critters | V32_HYBRID_UPGRADE | 32 | — | 16 | D | 高山弯角岩羊 |
| pack_c10_ancient_ruins_and_shrines | V32_HYBRID_UPGRADE | 32 | — | 10 | C K | 废弃矿车轨 |
| pack_c10_coastal_saltmarsh_and_reefs | V32_HYBRID_UPGRADE | 32 | — | 2 | K | 竹编蟹笼堆 |
| pack_c10_desert_oasis_and_volcanic_landforms | KEEP_POLISH | 32 | — | 19 | — | 火山灰焦枯木 |
| pack_c10_farmlands_pastures_and_fences | V32_HYBRID_UPGRADE | 32 | — | 8 | K | 白桦编篱笆 |
| pack_c10_roads_bridges_and_waystations | V32_HYBRID_UPGRADE | 32 | — | 1 | C K | 河湾木栈道 |
| pack_c10_temperate_and_birch_forests | KEEP_POLISH | 36 | — | 24 | — | 黄叶小檗丛 |
| pack_c10_underdark_fungi_and_crystals | KEEP_POLISH | 32 | — | 8 | — | 琥珀封脂岩块 |
| pack_c10_urban_streets_lanterns_and_clutter | KEEP_POLISH | 36 | — | 16 | — | 防撞拴马石 |
| pack_c11_17race_civilian_wardrobe_a | KEEP_POLISH | 36 | — | 4 | — | 酿酒橡木桶裙 |
| pack_c11_17race_civilian_wardrobe_b | KEEP_POLISH | 36 | — | 1 | — | 编绳铜铃腰 |
| pack_c11_artisan_workshops_and_machines | KEEP_POLISH | 32 | — | 28 | — | 炼金铜分馏塔 |
| pack_c11_carriages_ships_and_airships | V32_HYBRID_UPGRADE | 28 | — | 14 | C K | 拱篷行商车 |
| pack_c11_deepwell_traps_puzzles_and_camps | KEEP_POLISH | 32 | — | 10 | — | 壁龛弹出刺墙 |
| pack_c11_living_world_story_props_and_clues | V32_HYBRID_UPGRADE | 36 | — | 0 | A | 炼金禁配牌 |
| pack_c11_mh_ecosystem_mid_tier_beasts | V32_HYBRID_UPGRADE | 48 | — | 8 | D | 灰烬喷火蜥 |
| pack_c11_mh_mid_tier_forged_arsenal | KEEP_POLISH | 32 | — | 2 | — | 骨刺鲵皮猎裳 |
| pack_c11_music_arts_and_collectibles | KEEP_POLISH | 36 | — | 15 | — | 琥珀蝶标本 |
| pack_c11_tavern_banquets_and_regional_snacks | KEEP_POLISH | 36 | — | 0 | — | 杏仁蜂蜜华夫 |
| pack_c2_culinary_tableware_feasts | KEEP_POLISH | 26 | — | 0 | — | 雾沼紫砂煲百草莲藕老鸭药膳 |
| pack_c2_fauna_natural_wildlife | V32_HYBRID_UPGRADE | 26 | — | 8 | D | 灌木野猪 |
| pack_c2_maritime_vessels_islands | V32_HYBRID_UPGRADE | 14 | marine_encounter × 1 | 6 | C K | 黑帆海盗锯齿暗礁伏击湾 |
| pack_c2_monsters_isekai_ecology | V32_HYBRID_UPGRADE | 14 | — | 6 | D | 蓄水层霜颚晶鳞水蛇 |
| pack_c2_pets_companions | V32_HYBRID_UPGRADE | 20 | — | 4 | D | 黑白边境牧羊犬 |
| pack_c2_quests_factions_contracts | KEEP_POLISH | 25 | — | 0 | — | 深炉矮人与考工联合矿业同盟 |
| pack_c2_races_classes_builds | KEEP_POLISH | 29 | — | 0 | — | 古契邪术师 |
| pack_c2_relics_artifacts_curios | KEEP_POLISH | 21 | — | 0 | — | 恸哭黑曜窥影古镜 |
| pack_c2_wardrobe_fashion_dyes | KEEP_POLISH | 35 | — | 1 | — | 星陨暗靛金星轨拖尾披风 |
| pack_c2_weapons_tools_instruments | KEEP_POLISH | 30 | — | 0 | — | 铜砧矮人黄铜符文战锤 |
| pack_c3_culture_astral_monastic_order | KEEP_POLISH | 12 | weather_fx × 1 | 6 | — | 雪花石天顶折顶观星修院 |
| pack_c3_culture_clockwork_relic_expedition | KEEP_POLISH | 12 | — | 6 | — | 摆锤精密报时塔楼与修表坊 |
| pack_c3_culture_commonwealth_copperanvil | KEEP_POLISH | 12 | — | 6 | — | 地热铜釜黑麦精酿酒坊 |
| pack_c3_culture_concord_emerald_bough | V32_HYBRID_UPGRADE | 12 | — | 8 | C D | 苍林藤拱星露茶叙轩 |
| pack_c3_culture_greyharbor_south | V32_HYBRID_UPGRADE | 12 | — | 4 | C | 灰港珊瑚白石拱廊海贸税关 |
| pack_c3_culture_kingdom_morningstar | V32_HYBRID_UPGRADE | 12 | — | 6 | G | 金穗修道院蜂蜜酿酒回廊坊 |
| pack_c3_culture_marches_ironthorn | KEEP_POLISH | 12 | — | 6 | — | 霜脊黑花岗岩烽火边防哨楼 |
| pack_c3_culture_mistfen_apothecary_coven | V32_HYBRID_UPGRADE | 12 | — | 5 | C | 蓼蓝植物染坊与晒布披屋院 |
| pack_c3_culture_pelagic_eight_isles | V32_HYBRID_UPGRADE | 12 | — | 7 | C | 外海黑曜珊瑚海盘引航祠 |
| pack_c3_culture_steppe_nomad_khanate | V32_HYBRID_UPGRADE | 12 | — | 5 | A C | 草原海东青驿马换乘大棚 |
| pack_c4_culture_astral_order_scriptorium_sanctuary | KEEP_POLISH | 12 | — | 6 | — | 雪花白石日晷庭院泥金星历抄本院 |
| pack_c4_culture_clockwork_grand_orrery_foundry | V32_HYBRID_UPGRADE | 12 | — | 5 | A | 考工阶梯八角铜穹大天象仪博物院 |
| pack_c4_culture_copperanvil_deepforge_railworks | KEEP_POLISH | 12 | — | 5 | — | 铜砧水力锻锤重型铸造总坊 |
| pack_c4_culture_emerald_bough_starlight_sanctum | KEEP_POLISH | 12 | weather_fx × 1 | 6 | — | 月光银梭双曲飞檐织锦工坊阁 |
| pack_c4_culture_greyharbor_shipyard_admiralty | V32_HYBRID_UPGRADE | 12 | — | 5 | C D G | 灰港柚木龙门吊架造船索具坊 |
| pack_c4_culture_ironthorn_frostpass_garrison | V32_HYBRID_UPGRADE | 12 | — | 5 | K | 霜脊黑石铁闸军用关隘税堡 |
| pack_c4_culture_mistfen_spore_alchemists_market | V32_HYBRID_UPGRADE | 12 | — | 6 | A | 雾沼青石桩苦竹连廊水上百草市集 |
| pack_c4_culture_morningstar_harvest_tourney | V32_HYBRID_UPGRADE | 12 | — | 5 | C | 晨星金穗皇家比武观礼彩棚阁 |
| pack_c4_culture_pelagic_coral_sanctuary_regatta | V32_HYBRID_UPGRADE | 12 | — | 6 | C | 火山玄武岩潮汐贝雕珍珠坊 |
| pack_c4_culture_steppe_naadam_caravan_bazaar | KEEP_POLISH | 12 | — | 6 | — | 丝路驼铃皮毛香料互市大驿馆 |
| pack_c6_camp_feasts_and_tavern_dishes | KEEP_POLISH | 32 | — | 0 | — | 莓果奶油塔 |
| pack_c6_guild_and_frontier_halls | V32_HYBRID_UPGRADE | 24 | — | 16 | C G K W | 公会食堂 |
| pack_c6_homeland_spawns_villages | V32_HYBRID_UPGRADE | 28 | — | 21 | C | 晶尘杂货摊 |
| pack_c6_isekai_slow_life_homestead | KEEP_POLISH | 36 | — | 22 | — | 蜂蜡浇烛台 |
| pack_c6_labyrinth_floors_and_ff_crystals | V32_HYBRID_UPGRADE | 28 | — | 7 | K | 魔导主晶柱 |
| pack_c6_mh_monster_ecology_parts | V32_HYBRID_UPGRADE | 48 | — | 5 | D | 深海灯鲛 |
| pack_c6_mh_monster_forged_gear | KEEP_POLISH | 32 | — | 0 | — | 岩蜥肩甲 |
| pack_c6_random_encounters_and_copy_audit | V32_HYBRID_UPGRADE | 32 | story_data × 16 | 1 | A | 废弃哨塔 |
| pack_c6_route_c_cloaks_hair_expressions | KEEP_POLISH | 36 | — | 0 | — | 灰绒斗篷 |
| pack_c6_wow_mounts_caravans_companions | V32_HYBRID_UPGRADE | 24 | — | 4 | D | 浮空魔导艇 |
| pack_c7_deepwell_biomes_and_living_npcs | V32_HYBRID_UPGRADE | 48 | story_data × 24 | 7 | C | 琥珀封脂林 |
| pack_c7_homeland_micro_villages_b | V32_HYBRID_UPGRADE | 24 | — | 24 | C G | 悬木吊栈屋 |
| pack_c7_legacy_wardrobe_zone_meta | KEEP_POLISH | 24 | wardrobe_ui × 4 | 0 | — | 采药轻便衫 |
| pack_c7_mh_apex_monsters_and_gear | V32_HYBRID_UPGRADE | 48 | — | 17 | D | 灰烬火翼鸟 |
| pack_c7_race_facial_expressions | ENGINE_SHADER_OR_DATA_REPLACE | 17 | avatar_expression × 17 | 0 | — | 猫族神态谱 |
| pack_c7_route_c_soft_cloth_parts | KEEP_POLISH | 32 | — | 0 | — | 绯绒长披风 |
| pack_c7_seasonal_crops_orchards_fish | V32_HYBRID_UPGRADE | 54 | — | 19 | D | 竹制长钓竿 |
| pack_c7_tavern_feasts_brewing_crafts | KEEP_POLISH | 32 | — | 0 | — | 风干香肠拼盘 |
| pack_c7_territory_town_building_kits | V32_HYBRID_UPGRADE | 30 | — | 30 | C G | 中心水井亭 |
| pack_c7_water_cascade_weather_recipes | ENGINE_SHADER_OR_DATA_REPLACE | 24 | water_weather_fx × 24 | 0 | — | 断崖轰鸣瀑 |
| pack_c8_artisan_crafts_music_and_alchemy | KEEP_POLISH | 32 | — | 8 | — | 古币收藏盘 |
| pack_c8_deepwell_boss_arenas_and_relics | V32_HYBRID_UPGRADE | 40 | story_data × 20 | 6 | K | 雷弧导电极 |
| pack_c8_guild_commissions_and_chronicles | KEEP_POLISH | 24 | story_data × 12 | 0 | — | 行商路引匣 |
| pack_c8_interior_shops_and_guild_rooms | V32_HYBRID_UPGRADE | 28 | — | 24 | A | 锦绣裁缝铺 |
| pack_c8_living_town_streets_and_squares | V32_HYBRID_UPGRADE | 28 | — | 18 | C W | 巷尾晾衣架 |
| pack_c8_mh_subspecies_and_endgame_gear | V32_HYBRID_UPGRADE | 48 | — | 17 | D | 渊颚灯笼鲸 |
| pack_c8_ranch_livestock_pets_and_coops | V32_HYBRID_UPGRADE | 36 | — | 8 | D | 琥珀壁虎宠 |
| pack_c8_random_biome_landmarks | V32_HYBRID_UPGRADE | 32 | — | 6 | K | 采石废弃坑 |
| pack_c8_seasonal_festivals_and_fairs | V32_HYBRID_UPGRADE | 24 | — | 10 | C | 射箭套圈摊 |
| pack_c8_warfront_and_calamity_setpieces | V32_HYBRID_UPGRADE | 24 | — | 12 | C | 警报铜钟台 |
| pack_c9_deepwell_secret_floors_and_bosses | V32_HYBRID_UPGRADE | 52 | — | 17 | C D G K W | 深渊回响风琴 |
| pack_c9_grand_capital_core_plazas | V32_HYBRID_UPGRADE | 24 | — | 24 | C G K W | 钟楼织毯坊 |
| pack_c9_grand_freeport_landmarks | V32_HYBRID_UPGRADE | 24 | — | 24 | C G K M深井主塔 W | 飞艇云泊廊桥 |
| pack_c9_hub_social_exhibits_and_life | V32_HYBRID_UPGRADE | 32 | — | 17 | A W | 匠师徽章匣 |
| pack_c9_rare_color_morph_companions | V32_HYBRID_UPGRADE | 28 | — | 6 | D | 琥珀滑翔兽 |
| pack_c9_rare_crops_orchards_and_crafts | KEEP_POLISH | 40 | — | 3 | — | 琥珀流脂菌 |
| pack_c9_rare_encounter_clue_sites | V32_HYBRID_UPGRADE | 36 | — | 3 | A | 攒箭旧指路牌 |
| pack_c9_signature_provenance_weapons | KEEP_POLISH | 36 | — | 0 | — | 琥珀猎短匕 |
| pack_c9_signature_relics_and_garments | KEEP_POLISH | 32 | — | 0 | — | 船长红呢氅 |
| pack_c9_world_event_and_estate_blueprints | V32_HYBRID_UPGRADE | 28 | — | 28 | C G K W | 藏书古籍分号 |

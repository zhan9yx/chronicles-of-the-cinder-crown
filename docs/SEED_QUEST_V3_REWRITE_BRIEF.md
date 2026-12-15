# Session 3 · Round Q1 返修单

**待用户审过 v3.1 样章后再派发。Q2 尚未启动。** 先读 [写作与验收 v3.3](SEED_QUEST_AUTHORING_SKILL.md)、[样章六篇](../src/content/quest_packs/seed_v3_exemplars_pack12.js)、[GitHub 开源写小说 Skill 对标](narrative_reference/06_github_novel_writing_skills_benchmark.md) 与 [中文对白节奏诊所](narrative_reference/07_rpg_dialogue_and_anti_ai_prose_craft.md)。依据 [Q1 逐条复盘 §2.2](narrative_reference/05_round_q1_tone_postmortem.md)，范围仅 pack02–11，共 39 篇，保留 2、精修 12、重写 25。以逐项 ID 为准，首发四篇已单独按 v3.1 精修。

> **v3.1 文风铁律（氢模型原生发挥，双极防偏）**：既严禁 Q1 式的低龄童话与无厘头闹剧，也严禁 GPT 式的句号碎切电报体与分号堆砌；对话零分号 `；`，手札尽量零分号、并列用顿号 `、`，保持自然意合逗号流水与长短句交错，并写前做 4 行角色声纹卡、完稿做遮名盲测。

## 每篇交两次

- **先交故事**。按 [Session 3 登记与分档](world_bible/REGISTRY_AND_SESSION3.md) 登记后写自由稿和同名旁单。审稿人遮名盲读，核对来源、失败代价与一条完整路线，跑 `npm run eng:world`。旧稿一旦修改即须走新流程。阶段 B 需要逐拍抽查时另做[拆解单](SEED_QUEST_SCRIPT_TEMPLATE.md)并跑 `npm run eng:quest-scripts`。
- **再交任务**。结构化作者逐字保留获批文本，按[对照例和交接规范](SEED_QUEST_PIPELINE_AND_TRACKING.md)补上 worldRefs、发现、追踪、分支、计时与资源，旁单回填 questIds。确实需要专属建模时，先验证替代物，生成交接队列交由 Session 2 排期。逐句比对稿件与包，跑 `npm run eng:quests`、`npm run eng:quest-assets`、`node --test tests/seed-quest*.test.js`。任何改词都回到故事稿复审，原有开工条件不变。

## 派工表

每行只改对应包和自己的新测试。同一文件只交给一位作者。保留任务 ID、原有跨包钩子、有效触发来源和存档兼容。保留项也需压缩长对白并通过 v3 门禁。精修项保留矛盾和证据，重写项从风险、角色和玩家手段重建。清除旧叙事残留的奖励、场景和结局。

| 包 | 保留 | 精修 | 重写 | 具体方向 |
| --- | --- | --- | --- | --- |
| 02 | — | fp_seventh_mooring | fp_fog_bell_halfbeat、fp_gull_fake_coin、fp_corked_tide_chart | 无证救生艇保留利害。预兆要危及航路，另做私铸与海劫。 |
| 03 | — | — | dc_missing_pendulum_bite、dc_scrub_statue_boots、dc_gargoyle_faces_in、dc_carriage_double_crest | 宫廷继承、巡夜内应、税务腐败、暗渠危机。让贵族能赢。 |
| 04 | — | — | wb_moss_antler_crown、wb_owl_stole_tuning_fork、wb_bridge_wont_uncurl、wb_silent_cicada_ring | 盗伐、寄生瘟疫、月井失窃、死寂猎场。至少一次真实遭遇。 |
| 05 | — | iv_cold_anvil_sweat | iv_dragoncrystal_table_shim、iv_follow_squirrel_vein、iv_bellows_cough_harmonics | 保留熔岩巨龟的迁徙，补塌方、封渠或猎杀代价。另做矿权和事故隐瞒。 |
| 06 | fg_third_beacon_blue | fg_empty_saddle_returns | fg_soup_froze_on_ladle、fg_pick_bootprints_in_snow | 保住二十年冰爪刻痕。退役金与军纪冲突写实。补北境截粮与雪原追猎。 |
| 07 | — | wl_anvil_under_waterfall、wl_camp_already_lit、wl_crab_wearing_crown | wl_chest_walked_first | 保留冷泉试炼、星落争夺和蟹王领地。箱怪要有捕食逻辑，失手会受困或交战。 |
| 08 | dw_boots_for_floor_twenty | dw_wind_blows_upward | dw_plumb_bob_wont_sink | 留下旧靴与新手队。吊笼求救可限时。浮石裂谷写为有风险的测绘。 |
| 09 | — | cv_pepper_or_firewood、cv_empty_jars_weigh_more | cv_yak_signed_receipt、cv_ferry_plank_auction | 限价与夹带保留商人机锋，加入稽查。保留《最后一块渡板》标题，重写洪后渡权。 |
| 10 | — | ag_east_sea_celadon_crack | ag_cloak_has_three_sleeves、ag_lute_hummed_at_bid、ag_potion_turned_square | 远东客卿限本人声口，补盗窑风险或降级。另做技术窃密、拍卖串通和夜视药事故。 |
| 11 | — | fe_pearl_boats_jammed、fe_short_wick_lantern | fe_fawn_stole_blanket、fe_sluice_sings_offkey | 分别承接 families_paid、half_watch、winter_tracks、open_workshop。写采珠冲突、秘密引航、冬季迁徙和新闸事故。 |

## 执行顺序与交接

1. 用户通过样章后，先交 03、04、07、10、02 的小样。先审用户点名的箱怪、药剂、钟楼与港口。每篇只交标题、三轮交锋、失败代价和一条结局，审过再展开。同批约 75% 严肃冒险、25% 干涩机锋，必须有实际战斗、阴谋和两难。
2. 按表完成余篇。每个完工包设 voiceVersion 3。保住 Q1 的 39 个稳定 ID 和 117 条结局覆盖，新增分支加测。原 Q1 固定批次测试切至核验实际版本，保留旧 v2 快照回归。禁止放宽门禁或在旧版白名单下加新任务。
3. 新系列先画出完整图，标出每章结局、区域、NPC、等待小时与下一章。把整个系列交给一位作者，首章分配，后章按结局分流。两种存档都测，上一章刚结束时、延迟结束时各读档一次。限时任务先写无人干预的结果，分别跑按时、恰好到期、休息跳时、错过后续和重复载入。
4. 批量生产须另获开工指令。交付真实 ID、模型来源、奖励差异、每条失败路线与门禁记录。参照 Skill 末节跑全量验收。不要改底层系统、其他包、契约、参考语料或并行资产。

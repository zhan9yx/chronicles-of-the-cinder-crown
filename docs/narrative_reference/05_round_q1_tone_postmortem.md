# Round Q1 种子支线「基调、成熟度与标题病理」全量复盘报告
# Brutally Honest Tone, Maturity & Title Pathology Postmortem (All 11 Packs / 43 Quests)

> **审计对象**：全部 11 个已合入种子任务包（`src/content/quest_packs/seed_*.js`，共 **43 条任务 / 196 个演出节点 / 131 个结局 / 67 次检定**，含 Pack 01 基线 4 条 + Session 3 Round Q1 新增 10 包 39 条）+ 制作规范 [SEED_QUEST_AUTHORING_SKILL.md](../SEED_QUEST_AUTHORING_SKILL.md) + 语体验收器 [QuestVoice.js](../../src/domain/quests/seed/QuestVoice.js) + 架构校验器 [SeedQuestSchema.js](../../src/domain/quests/seed/SeedQuestSchema.js) + 参考语料 [02_mmorpg_isekai_quest_corpus.md](02_mmorpg_isekai_quest_corpus.md)。
>
> **审计触发源**：用户对 Round Q1 的直接否决意见——① **「很幼稚，像童话」**（如害羞往石头缝钻的宝箱怪）；② **「有点莫名其妙」**（如酒馆喊干杯把方冻震进嘴里、打个嗝获夜视）；③ **「都很莫名其妙的名字」**（如《滴水兽朝里看》《两枚家徽一辆车》《烧瓶里的药水变方了》《雾钟慢半拍》《退潮前别拔塞》《空泊位系着缆》）。

---

## 一、核心结论与硬核量化体检（Executive Diagnosis）

**一句话诊断**：Session 3 Round Q1 发生了一次**教科书级的钟摆式矫枉过正**。为了纠正 v1 时代“100% 苦情账本、古风电报腔、全员 `XX的YY` 标题”的毛病，v2.1 规范（`SEED_QUEST_AUTHORING_SKILL.md`）连同引擎校验器（`QuestVoice.js` / `SeedQuestSchema.js`）在不知不觉中把全部 10 位作者强行锁进了**“低幼童话绘本 + 迪士尼萌宠 + 莫名其妙冷笑话标题 + 零危机合家欢闹剧”**的狭窄笼子里。

以下全部统计均由静态扫描 11 个包（43 条任务）实测得出，无一估算：

| 审计维度 | 全库 43 条实测 | Round Q1 39 条实测 | 诊断结论 |
| :--- | ---: | ---: | :--- |
| **标题审计 `FAIL`（怪诞/低幼/莫名其妙）** | **30 / 43 (69.8%)** | **28 / 39 (71.8%)** | 灾难级。仅 4 条标题（9.3%）达到地道 RPG/轻小说水准 |
| **任务整体判定 `REWRITE`（推倒重写）** | **26 / 43 (60.5%)** | **25 / 39 (64.1%)** | 超六成任务核心立意已滑向绘本/闹剧，改字句救不回 |
| **任务整体判定 `KEEP`（可直接保留）** | **3 / 43 (7.0%)** | **2 / 39 (5.1%)** | 全库仅 3 条真正成熟扎实（`salt_notches` / `fg_third_beacon_blue` / `dw_boots_for_floor_twenty`） |
| **`combat`（战斗/武力冲突）节点占比** | **0 / 196 (0.0%)** | **0 / 177 (0.0%)** | **绝对零战斗**。整片奇幻大陆没有一场真正的魔物袭击或恶徒冲突 |
| **正向声望结局（合家欢收尾）占比** | **119 / 131 (90.8%)** | **112 / 119 (94.1%)** | 几乎所有人都是好人、所有误会皆大欢喜、毫无道德代价 |
| **结局当面反应带感叹号 `！` 占比** | **114 / 131 (87.0%)** | **104 / 119 (87.4%)** | 全员情景喜剧啦啦队式亢奋收尾（“哈哈！/痛快！/就这么办！”） |
| **开场首句为“嘘…/别…/慢…/快…”惊呼** | **27 / 43 (62.8%)** | **24 / 39 (61.5%)** | 机械复读的“手忙脚乱惊呼开场模板”，毫无冷峻/克制人物声口 |
| **声学/发声/跑调机关核心梗占比** | **16 / 43 (37.2%)** | **13 / 39 (33.3%)** | 超过三分之一任务都在“听音/共鸣/跑调/吹哨/唱歌” |
| **NPC 口述单拍字数（均值 / 最小 / 中位）** | **85.8 / 66 / 84 字** | **86.2 / 66 / 84 字** | 受 `QuestVoice.js` 50 字下限逼迫，全员啰嗦解释笑点，无法惜字如金 |
| **萌宠/小动物高频词总出现次数** | **204 次** | **188 次** | 松鼠/海鸥/河狸/雪猿/驮牛/小鹿/蟹/甲虫/猫头鹰/幼鳐/喜鹊/地鼠/雨燕/短腿猎犬 |
| **低幼/搞笑口癖词频（`小家伙/噗/喷嚏/嗝/蹭/闹脾气/乖乖`）** | **64 次** | **55 次** | `小家伙`13、`噗`13、`蹭`13、`喷嚏`11、`嗝`9、`乖乖`5、`阿嚏`5、`闹脾气`3 |

> **关键发现**：**晨冠王都（Pack 03）**与**翡翠白桦（Pack 04）**两包为 **4/4 全军覆没（100% `REWRITE`）**；**奇匠行会（Pack 10）**3/4 `REWRITE` + 1/4 错配 `unique_scenario`；**自由港（Pack 02）**与**铁脉锻炉（Pack 05）**各 3/4 `REWRITE`。这绝非个别作者发挥失常，而是**规范与校验器的系统性中毒**。

---

## 二、全量 43 条任务标题审计与「保留/改写」总表（Pack 01 – Pack 11）

### 2.1 分包统计总览

| 包文件 | 任务数 | 标题 `PASS` | 标题 `BORDERLINE` | 标题 `FAIL` | 判定 `KEEP` | 判定 `REVISE` | 判定 `REWRITE` | 灾情评级 |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :--- |
| `pack01` (`salt_and_stone`) | 4 | 1 | 1 | 2 | 1 | 2 | 1 | 中度（v2.1 改写示范种下毒根） |
| `pack02` (`freeport_harbor`) | 4 | 0 | 0 | 4 | 0 | 1 | 3 | **重灾**（3条标题被用户点名） |
| `pack03` (`dawncrest_court`) | 4 | 0 | 0 | 4 | 0 | 0 | 4 | **全灭**（2条标题被用户点名） |
| `pack04` (`whitebirch_grove`) | 4 | 0 | 0 | 4 | 0 | 0 | 4 | **全灭**（4条全为儿童绘本） |
| `pack05` (`ironvein_forge`) | 4 | 0 | 0 | 4 | 0 | 1 | 3 | **重灾**（矮人王都写成萌宠/喜剧） |
| `pack06` (`frostgate_watch`) | 4 | 0 | 2 | 2 | 1 | 1 | 2 | 冰火两重天（含全库最佳之一） |
| `pack07` (`wilderness_luck`) | 4 | 1 | 2 | 1 | 0 | 3 | 1 | 含用户点名 #1 害羞宝箱怪 |
| `pack08` (`deepwell_surface`) | 3 | 1 | 0 | 2 | 1 | 1 | 1 | 相对最稳（含全库最佳之一） |
| `pack09` (`caravan_routes`) | 4 | 1 | 2 | 1 | 0 | 2 | 2 | 标题较好但半数沦为萌兽闹剧 |
| `pack10` (`artisan_guilds`) | 4 | 0 | 1 | 3 | 0 | 1 | 3 | **重灾**（含用户点名 #2 方冻） |
| `pack11` (`followup_echoes`) | 4 | 0 | 1 | 3 | 0 | 2 | 2 | 重灾（鱼汤喇叭/春卷小鹿/夹胡蟹） |
| **全库合计（11 包）** | **43** | **4 (9.3%)** | **9 (20.9%)** | **30 (69.8%)** | **3 (7.0%)** | **14 (32.6%)** | **26 (60.5%)** | **整体不可直接上线** |
| *其中 Round Q1（Pack 02–11）* | *39* | *3 (7.7%)* | *8 (20.5%)* | *28 (71.8%)* | *2 (5.1%)* | *12 (30.8%)* | *25 (64.1%)* | *需整批回炉重构* |

### 2.2 全量 43 条逐条审计明细表

> 标题评级标准：`PASS` = 地道西幻 CRPG / 日式奇幻 RPG / 轻小说标题，自然有画面感与事件指向；`BORDERLINE` = 概念成立但句式偏口语流水账或略显拗口，微调即可；`FAIL` = 低幼绘本腔、冷笑话式怪诞造句、断句谜语或情景喜剧吐槽，直接出戏。
> 处置标准：`KEEP` = 核心立意、基调、节奏均成熟，可直接保留（至多微修单字/标题）；`REVISE` = 骨架扎实，需重命名 + 手术刀切除幼稚/闹剧拍或拔高冲突；`REWRITE` = 核心立意就是儿童绘本/萌宠过家家/荒诞闹剧，必须推倒重写。

| # | 包 | Quest ID | 当前标题 & 坐标 | Tier | 标题评级 | 标题精确病灶 | 处置判定 | 正文核心诊断与处置建议 |
|---:|:---|:---|:---|:---|:---|:---|:---|:---|
| 01 | P01 | `salt_notches` | 《退潮之后》([pack01:6](../../src/content/quest_packs/seed_unique_scenarios_pack01.js#L6)) | `unique_scenario` | **PASS** | 4字克制留白，悬念自然，地道 RPG 标题 | **KEEP** | **全库标杆 #1**。暴风雨夜失踪七船、行会封口、女儿暗码、救人与保礁的真实权衡。仅需微删 `witness` 拍“笑得打嗝”(L55)。 |
| 02 | P01 | `milk_tooth` | 《别回头，看鹿》([pack01:70](../../src/content/quest_packs/seed_unique_scenarios_pack01.js#L70)) | `unique_scenario` | **BORDERLINE** | 略带刻意矫情的短视频/绘本指令感（抄自 SKILL L17） | **REVISE** | 人鹿分水旧约骨架尚可，但 `sneeze` 拍（打喷嚏逗乐白鹿舔鼻子、帽子顶泉水）与“学你走路/躺毯子上”过甜过幼稚。删闹剧拍、加重农庄生存冲突。 |
| 03 | P01 | `left_stamp` | 《石头会唱歌》([pack01:126](../../src/content/quest_packs/seed_unique_scenarios_pack01.js#L126)) | `rare_chain` | **FAIL** | 幼儿园绘本标题（直接照搬 SKILL L17 毒例） | **REVISE** | 十二学徒署名权 vs 卖高价的矮人工匠冲突有骨肉，但被“唱歌石门楣/十二张笑脸/塞胡子里”童话化了。重命名（如《十二枚反凿印》）并去声学童话梗。 |
| 04 | P01 | `wet_flour` | 《面粉长腿了》([pack01:190](../../src/content/quest_packs/seed_unique_scenarios_pack01.js#L190)) | `emergent_local` | **FAIL** | 低幼拟人绘本标题（直接照搬 SKILL L16 毒例） | **REWRITE** | 整条任务都是暖砂地鼠揉面、打香草嗝、学叫声像求偶换熟梨酵种。彻底推倒，改为真正的渡口粮荒走私或商队货损纠纷。 |
| 05 | P02 | `fp_fog_bell_halfbeat` | 《雾钟慢半拍》([pack02:7](../../src/content/quest_packs/seed_freeport_harbor_pack02.js#L7)) | `mythic_omen` | **FAIL** | **用户点名**。像文艺民谣歌名，毫无预兆级厚重感 | **REWRITE** | `mythic_omen` 顶级预兆槽位，谜底竟是发光幼鳐+护短岩蟹拿沉船铜牌当挡风门取暖，完全儿戏化。重写为真正威胁航道或牵出深海异象的雾夜预兆。 |
| 06 | P02 | `fp_gull_fake_coin` | 《海鸥不收假币》([pack02:141](../../src/content/quest_packs/seed_freeport_harbor_pack02.js#L141)) | `emergent_local` | **FAIL** | 萌宠段子式标题，像动物园搞笑新闻 | **REWRITE** | “独眼验币官海鸥”为炸虾啄翻假币袋、假币变半价炸虾券——把极具潜力的“东栈桥私铸假币案”糟蹋成了卡通短片。删掉海鸥戏码，写成硬核港口假币调查。 |
| 07 | P02 | `fp_corked_tide_chart` | 《退潮前别拔塞》([pack02:265](../../src/content/quest_packs/seed_freeport_harbor_pack02.js#L265)) | `rare_chain` | **FAIL** | **用户点名**。脱离语境像莫名其妙的浴缸/马桶梗 | **REWRITE** | 全程喷一脸麦酒泡沫、研究海盐精酿啤酒，零冒险冲突、零自由港暗流。推倒重写。 |
| 08 | P02 | `fp_seventh_mooring` | 《空泊位系着缆》([pack02:395](../../src/content/quest_packs/seed_freeport_harbor_pack02.js#L395)) | `unique_scenario` | **FAIL** | **用户点名**。为避 `的` 字生造的残缺观察句，读起来别扭拗口 | **REVISE** | **Q1 极少数好骨架！**暴雨夜受伤老舵手藏匿无证救生艇躲避海关拆船斧，认罚/黑船/沉礁三选各有分量。仅需改地道标题（如《七号泊位暗缆》）并收紧鱼汤闲聊。 |
| 09 | P03 | `dc_missing_pendulum_bite` | 《谁把钟摆啃了》([pack03:7](../../src/content/quest_packs/seed_dawncrest_court_pack03.js#L7)) | `rare_chain` | **FAIL** | 低幼侦探绘本设问句（`谁把X啃了`） | **REWRITE** | 吃锡小甲虫把王都钟摆啃出消音锯齿、获聘钟楼“校准助教”吃废铜口粮。彻底低幼化，全毁重写。 |
| 10 | P03 | `dc_scrub_statue_boots` | 《替石像擦靴子》([pack03:163](../../src/content/quest_packs/seed_dawncrest_court_pack03.js#L163)) | `emergent_local` | **FAIL** | 鸡毛蒜皮家务活式标题，毫无王都质感 | **REWRITE** | 贵族侍从踩骑士雕像左靴传莓果烤饼约会、放踏脚凳或交“烤饼税”解决。极低烈度合家欢过家家，重写为王都真实治安/权贵摩擦。 |
| 11 | P03 | `dc_gargoyle_faces_in` | 《滴水兽朝里看》([pack03:313](../../src/content/quest_packs/seed_dawncrest_court_pack03.js#L313)) | `mythic_omen` | **FAIL** | **用户点名**。怪诞生硬的短谜语句，毫无史诗/惊悚感 | **REWRITE** | 把王都 `mythic_omen` 写成了滴水兽转头帮金羽雨燕雏鸟挡风、钟工给木槌裹软羊皮怕吵醒小鸟。**最刺眼的预兆级低幼化灾难之一**。 |
| 12 | P03 | `dc_carriage_double_crest` | 《两枚家徽一辆车》([pack03:457](../../src/content/quest_packs/seed_dawncrest_court_pack03.js#L457)) | `rare_chain` | **FAIL** | **用户点名**。读起来像小学算术应用题 | **REWRITE** | 挂着王都派系紧张触发条件，结果反转成“姐弟俩其实都在护旧情和胖短腿猎犬，拿羊肉派当车契皆大欢喜”。毫无宫廷权谋的分量。 |
| 13 | P04 | `wb_moss_antler_crown` | 《鹿角上长蘑菇了》([pack04:7](../../src/content/quest_packs/seed_whitebirch_grove_pack04.js#L7)) | `unique_scenario` | **FAIL** | 典型儿童睡前故事标题（`X上长Y了`） | **REWRITE** | `unique_scenario` 竟写成“鹿先生”带熟人见蘑菇人、喷荧光粉让眉毛发亮、白耳小鹿跟回家。全库最像幼儿园绘本的任务之一。 |
| 14 | P04 | `wb_owl_stole_tuning_fork` | 《猫头鹰借走了音叉》([pack04:174](../../src/content/quest_packs/seed_whitebirch_grove_pack04.js#L174)) | `emergent_local` | **FAIL** | 拟人绘本标题（动物“借走了”乐器） | **REWRITE** | 猫头鹰拿音叉震树皮甲虫当开饭铃，结局请回琴台当“灰羽首席报时员”。纯童话动画片。 |
| 15 | P04 | `wb_bridge_wont_uncurl` | 《藤桥今天闹脾气》([pack04:306](../../src/content/quest_packs/seed_whitebirch_grove_pack04.js#L306)) | `rare_chain` | **FAIL** | 顶级低幼拟人绘本标题（死物/植物“闹脾气”） | **REWRITE** | 活藤桥有“起床气”、喝了矮人苦麦酒“摆脸色罢工”、立牌“惹藤桥生气者罚请喝花蜜”、藤梢勾蜜酒壶。儿童文学浓度爆表。 |
| 16 | P04 | `wb_silent_cicada_ring` | 《林子突然不响了》([pack04:454](../../src/content/quest_packs/seed_whitebirch_grove_pack04.js#L454)) | `rare_chain` | **FAIL** | 平淡口语大白话句，把悬疑感说没了（对比《百步死寂》） | **REWRITE** | 开场“林鸟张嘴却无声”本极佳，中段立刻泄气成“甲虫大爷换新衣裳”、蜕壳把“嘘”字倒出来、给松鼠“拎包入住”。高开低走成童话。 |
| 17 | P05 | `iv_dragoncrystal_table_shim` | 《别拿晶石垫桌脚》([pack05:8](../../src/content/quest_packs/seed_ironvein_forge_pack05.js#L8)) | `emergent_local` | **FAIL** | 情景喜剧吐槽句，像公众号段子 | **REWRITE** | 老板拿余烬石垫晃酒桌、烫破围裙、结局改卖炉心热麦酒。零危险、零矮人工业硬核感。 |
| 18 | P05 | `iv_follow_squirrel_vein` | 《跟着松鼠找矿》([pack05:163](../../src/content/quest_packs/seed_ironvein_forge_pack05.js#L163)) | `rare_chain` | **FAIL** | 儿童探索绘本标题（“跟着小动物找宝贝”） | **REWRITE** | 红尾松鼠“小矿工”用磁砂砌挡风墙、矮人拿松果交易并给松鼠钉毛毡巢箱。彻底迪士尼化。 |
| 19 | P05 | `iv_bellows_cough_harmonics` | 《风箱咳出了和弦》([pack05:311](../../src/content/quest_packs/seed_ironvein_forge_pack05.js#L311)) | `rare_chain` | **FAIL** | 刻意造怪的拟人句（风箱“咳出”和弦） | **REWRITE** | 第 N 个声学共振工坊梗，毫无风险与矛盾，收尾全街铁匠合奏工匠合唱。 |
| 20 | P05 | `iv_cold_anvil_sweat` | 《冷铁砧在冒汗》([pack05:474](../../src/content/quest_packs/seed_ironvein_forge_pack05.js#L474)) | `mythic_omen` | **FAIL** | 拟人生理怪喻（`冒汗`），冲淡地底巨兽预兆感 | **REVISE** | **核心奇观很好**（地底熔岩巨龟迁徙令停火铸币砧渗出岩盐暖水），但被“老寿星”“公共泡手暖池”泄成温吞水。改标题（如《地底移脉》），补足暗渠塌陷风险与行会猎杀/封渠矛盾。 |
| 21 | P06 | `fg_soup_froze_on_ladle` | 《汤勺粘在胡子上》([pack06:9](../../src/content/quest_packs/seed_frostgate_watch_pack06.js#L9)) | `emergent_local` | **FAIL** | 纯粹卡通滑稽剧标题，与严酷北境要塞完全割裂 | **REWRITE** | 军需官胡子焊死在铁勺上、雪橇犬打带火星喷嚏烤香熏鱼。严重破坏铁荆霜门冷峻边防气质。 |
| 22 | P06 | `fg_empty_saddle_returns` | 《空鞍自己回来了》([pack06:134](../../src/content/quest_packs/seed_frostgate_watch_pack06.js#L134)) | `rare_chain` | **BORDERLINE** | 意象极好，但 `自己回来了` 偏口语散漫（改为《空鞍归营》即 PASS） | **REVISE** | 少见的克制成熟叙事：退役前夕老斥候与偷猎夹伤狼崽、退役金风险，无任何低幼闹剧。仅需紧缩标题、略提盗猎者/军纪压力。 |
| 23 | P06 | `fg_pick_bootprints_in_snow` | 《去雪地认靴印》([pack06:273](../../src/content/quest_packs/seed_frostgate_watch_pack06.js#L273)) | `rare_chain` | **FAIL** | 像任务追踪栏 `objectiveZh` 误粘贴，毫无标题质感 | **REWRITE** | 军械库外巨人脚印本是绝佳警戒危机，却泄气成母雪猿温柔丢“松软雪球”吓唬人、码三捆枯枝礼貌换废炭给宝宝暖脚。纯童话。 |
| 24 | P06 | `fg_third_beacon_blue` | 《第三座烽火偏蓝》([pack06:388](../../src/content/quest_packs/seed_frostgate_watch_pack06.js#L388)) | `mythic_omen` | **BORDERLINE** | 意象极佳，仅 `偏蓝` 略像色卡术语（改为《北脊蓝烽》即极佳） | **KEEP** | **全库标杆 #2**。二十年前冰裂封山、三名留守斥候逢冬雾点铜盐蓝火报路未塌、石沿第二十道冰爪刻痕。沉静克制、余韵深长、零幼稚零闹剧！ |
| 25 | P07 | `wl_chest_walked_first` | 《箱子比我先跑了》([pack07:9](../../src/content/quest_packs/seed_wilderness_luck_pack07.js#L9)) | `unique_scenario` | **FAIL** | 卡通追逐剧标题，糟蹋高幸运独特剧情槽位 | **REWRITE** | **用户点名头号反面教材**。把经典 D&D 宝箱怪写成“没扣好衣裳羞得钻石缝的小侄女”、受惊打响嚏吐铜扣换喜鹊钥匙。彻底推倒重写！ |
| 26 | P07 | `wl_anvil_under_waterfall` | 《溪水底下有人打铁》([pack07:144](../../src/content/quest_packs/seed_wilderness_luck_pack07.js#L144)) | `unique_scenario` | **BORDERLINE** | 颇有怪谈/轻小说勾子感，略长偏白（如《冷泉隐砧》更凝练） | **REVISE** | 金矮人锻师在高山冷泉水下淬兵的核心画面够酷，但仍堆砌声学共鸣梗 + 溪底燧石刮出玻璃釉的巧合闹剧。去巧合改真试炼、压低亢奋腔。 |
| 27 | P07 | `wl_camp_already_lit` | 《谁替我生的营火》([pack07:297](../../src/content/quest_packs/seed_wilderness_luck_pack07.js#L297)) | `unique_scenario` | **BORDERLINE** | 私人荒野陌生营火的悬念感不错，略偏口语问句 | **REVISE** | 暮夜私人领地不速之客测擦山流星，基调不低幼，但全程偏甜偏安逸（温果酒、歪头看酒面倒影）、缺乏星落异象的风险与竞逐张力。 |
| 28 | P07 | `wl_crab_wearing_crown` | 《背着钟壳的蟹王》([pack07:435](../../src/content/quest_packs/seed_wilderness_luck_pack07.js#L435)) | `unique_scenario` | **PASS** | 扎实鲜明的奇幻/怪猎风生态名，一眼画面感强 | **REVISE** | 巨蟹负古铜钟冠的设定极有怪猎奇观味，但被两段 `failTo` 毁成卡通（芦苇低音哄得蟹王眯眼摇壳、滑倒被蟹壳精准拓印还掉免费护盾）。删闹剧、补压迫感。 |
| 29 | P08 | `dw_wind_blows_upward` | 《井口风是朝上吹的》([pack08:10](../../src/content/quest_packs/seed_deepwell_surface_pack08.js#L10)) | `mythic_omen` | **FAIL** | 8字中学物理观察句，平淡啰嗦（对比《深井逆风》） | **REVISE** | 失联半年测风队从三十七层借净风推空吊笼报信、与封井巡夜队抢时间——非常好的深井预兆！只需改标题并删掉 `salt_gust` 吹飞帽子搞笑桥段。 |
| 30 | P08 | `dw_plumb_bob_wont_sink` | 《铅锤浮在半空》([pack08:150](../../src/content/quest_packs/seed_deepwell_surface_pack08.js#L150)) | `rare_chain` | **FAIL** | 干瘪的怪现象流水账句子，无冒险钩子 | **REWRITE** | 垂球浮空吸走铁匠热水壶滴靴子、`spoon_mishap` 拿汤勺连人带皮带吸到脚离地还奇迹指出 30° 暗洞——纯猫和老鼠物理喜剧。 |
| 31 | P08 | `dw_boots_for_floor_twenty` | 《寄存了三年的靴子》([pack08:278](../../src/content/quest_packs/seed_deepwell_surface_pack08.js#L278)) | `unique_scenario` | **PASS** | 自然、厚重、带故事余味的典型冒险者公会标题 | **KEEP** | **全库标杆 #3**。十九号铁柜三年零一天到期、二十层失踪先驱者遗物、新手队凑银币救滑石坡伤员。成熟、克制、零闹剧、有真冒险者传承感！ |
| 32 | P09 | `cv_yak_signed_receipt` | 《驮牛先摁了手印》([pack09:10](../../src/content/quest_packs/seed_caravan_routes_pack09.js#L10)) | `emergent_local` | **FAIL** | 卡通拟人段子（牛“摁手印”） | **REWRITE** | 驮牛啃货单、踩火漆、打胡椒喷嚏舔袖子、进城当“牛蹄印胡椒”活招牌。纯逗乐喜剧。 |
| 33 | P09 | `cv_pepper_or_firewood` | 《买柴火送胡椒》([pack09:136](../../src/content/quest_packs/seed_caravan_routes_pack09.js#L136)) | `emergent_local` | **BORDERLINE** | 有中世纪市集钻限价空子的真实狡黠感，略偏轻量喜剧 | **REVISE** | 商贩绕开限价令的底层逻辑很像《天国：拯救》，仅被 `spill` 拍（胡椒袋滚靴尖、稽查员憋喷嚏翘胡子、靠热汤收买）拉成闹剧。改严肃市井博弈。 |
| 34 | P09 | `cv_ferry_plank_auction` | 《最后一块渡板》([pack09:260](../../src/content/quest_packs/seed_caravan_routes_pack09.js#L260)) | `rare_chain` | **PASS** | 干脆凝练的商道危机好标题，毫不做作 | **REWRITE** | **好标题被彻底浪费！**打开一看竟是胖河狸拖渡板筑坝、扁尾巴泼水交“买路鱼”、威胁“请小坝主拍稽查一脸水”。保留标题，重写为真正的洪后过河利益争抢。 |
| 35 | P09 | `cv_empty_jars_weigh_more` | 《空坛子压弯了车轴》([pack09:375](../../src/content/quest_packs/seed_caravan_routes_pack09.js#L375)) | `rare_chain` | **BORDERLINE** | 有走私/夹带悬念，略长偏整句（如《压轴空坛》或《沉重的空坛》） | **REVISE** | 借退货空酱菜坛掩护新釉料躲避大窑主拦截，没有幼稚动物与荒诞闹剧。只需改紧凑标题，并补入真正的大窑主打手/行会稽查压力。 |
| 36 | P10 | `ag_cloak_has_three_sleeves` | 《斗篷怎么多只袖子》([pack10:8](../../src/content/quest_packs/seed_artisan_guilds_pack10.js#L8)) | `emergent_local` | **FAIL** | 8字情景喜剧疑问句，琐碎无味 | **REWRITE** | 裁缝打盹多缝一只袖、试穿手肘捅出领口、热烤栗子滑进暗袖、教头当场加订六件。全无冒险价值。 |
| 37 | P10 | `ag_lute_hummed_at_bid` | 《鲁特琴自己举了牌》([pack10:148](../../src/content/quest_packs/seed_artisan_guilds_pack10.js#L148)) | `rare_chain` | **FAIL** | 死物拟人荒诞标题（琴“自己举了牌”） | **REWRITE** | 断弦弹起号牌 + 又一个声学共鸣双器认亲 + 三结局全给同一把琴。套路极度疲劳。 |
| 38 | P10 | `ag_potion_turned_square` | 《烧瓶里的药水变方了》([pack10:312](../../src/content/quest_packs/seed_artisan_guilds_pack10.js#L312)) | `rare_chain` | **FAIL** | **用户点名**。9字无厘头冷笑话标题 | **REWRITE** | **用户点名二号反面教材**。药水结方冻随酒馆干杯翻跟头、震进玩家嘴里、薄荷柑橘味打嗝开夜视、结局做碰杯跳跳甜点。彻底推倒！ |
| 39 | P10 | `ag_east_sea_celadon_crack` | 《开片声停在第三响》([pack10:446](../../src/content/quest_packs/seed_artisan_guilds_pack10.js#L446)) | `unique_scenario` | **BORDERLINE** | 文气克制不幼稚，但偏雅玩散文、缺 RPG 冒险张力 | **REVISE** | 声口沉稳且正确落实了“远东客卿”设定，但把稀缺 `unique_scenario` 槽位花在两位匠人听瓶子“叮”一声上（且三结局奖励完全相同、又是声学梗 #16）。建议降级或补入海商盗窑/跨海委托冲突。 |
| 40 | P11 | `fe_pearl_boats_jammed` | 《礁口挤满了采珠船》([pack11:9](../../src/content/quest_packs/seed_followup_echoes_pack11.js#L9)) | `rare_chain` | **BORDERLINE** | 写实不低幼，但像新闻播报整句（改为《外礁争道》更利落） | **REVISE** | 承接 `families_paid` 余波方向完全正确，唯独被 `wrong_horn` 鱼汤铜筒闹剧（四条舢板端饭碗划来、“划澡盆来蹭汤”）毁掉严肃感。删掉闹剧拍，写成真实港口利益冲突。 |
| 41 | P11 | `fe_short_wick_lantern` | 《半截灯芯够亮了》([pack11:143](../../src/content/quest_packs/seed_followup_echoes_pack11.js#L143)) | `rare_chain` | **FAIL** | 像莫名其妙的居家闲话，完全看不出夜航/暗线气质 | **REVISE** | 承接 `half_watch` 的无名掌灯人续篇氛围尚可，但被梅芙反复“憋笑打嗝 + 拍惊胖海鸥背锅”拉低成熟度。改标题（如《外礁短芯灯》）并去打嗝闹剧。 |
| 42 | P11 | `fe_fawn_stole_blanket` | 《小鹿把毛毯叼走了》([pack11:275](../../src/content/quest_packs/seed_followup_echoes_pack11.js#L275)) | `emergent_local` | **FAIL** | 百分百低幼儿童绘本标题 | **REWRITE** | 小鹿叼毛毯盖麦苗、把自己卷成“春卷”、拿鼻子推树枝当“小监工”、窝毛毯里“眼睛美得眯成缝”。全库最甜腻的绘本续篇。 |
| 43 | P11 | `fe_sluice_sings_offkey` | 《新水闸唱跑调了》([pack11:412](../../src/content/quest_packs/seed_followup_echoes_pack11.js#L412)) | `rare_chain` | **FAIL** | 幼稚拟人（水闸“唱跑调了”）+ 声学梗审美疲劳 | **REWRITE** | 溪蟹“逃票客”躲音槽夹住矮人胡子尖、留“第十三道和声槽”、螃蟹拿钳子敲石头抗议再给它单留乘凉小窝。彻底滑进童话肥皂剧。 |

---

## 三、五大核心病理分类与原文铁证（Categorized Pathology Breakdown）

### 病理 A：低幼童话拟人化与「迪士尼绘本萌宠腔」（严重度：致命）

在一部定位对标《博德之门 3》《巫师 3》《怪物猎人》《香格里拉·边境》的奇幻 RPG 中，Round Q1 却系统性地把**魔物、构装体、活植物、野生猛兽**全部改造成了**会害羞、会闹脾气、会卖萌、懂礼貌交易的儿童绘本角色**：

1. **害羞的宝箱怪（用户点名原句）** — [seed_wilderness_luck_pack07.js:23](../../src/content/quest_packs/seed_wilderness_luck_pack07.js#L23), [L56](../../src/content/quest_packs/seed_wilderness_luck_pack07.js#L56), [L113](../../src/content/quest_packs/seed_wilderness_luck_pack07.js#L113)
   > `总把自家活体货箱当成害羞的小侄女哄。`（L23）
   > `林子里的灰喜鹊刚抢走了它的黄铜锁匙，小家伙觉得自己没扣好衣裳，羞得直往石头缝钻呢！`（L56）
   > `行啊，连我家货柜都踮着蟹腿往你手心递！`（L113）
   *诊断*：D&D 最具心理压迫感的标志性陷阱怪物（Mimic），在高幸运 `unique_scenario` 里被降格成了“怕走光的害羞小侄女”。

2. **闹脾气、有起床气的活藤桥** — [seed_whitebirch_grove_pack04.js:318](../../src/content/quest_packs/seed_whitebirch_grove_pack04.js#L318), [L385](../../src/content/quest_packs/seed_whitebirch_grove_pack04.js#L385), [L412](../../src/content/quest_packs/seed_whitebirch_grove_pack04.js#L412), [L433](../../src/content/quest_packs/seed_whitebirch_grove_pack04.js#L433)
   > `每天清晨跟活木桥唠嗑，坚称每根老藤都有起床气。`（L318）
   > `这老藤平时喝惯了晨露，猛灌一口苦酒，直接给我们摆脸色罢工了。`（L385）
   > `主藤彻底铺平在河面上，藤梢还意犹未尽地朝蜜酒壶勾了勾。`（L412）
   > `木牌写大点——惹藤桥生气者，罚请它喝接骨木花蜜一杯！`（L433）

3. **“鹿先生”与“松鼠拎包入住”与“灰羽首席”** — 整包 [seed_whitebirch_grove_pack04.js](../../src/content/quest_packs/seed_whitebirch_grove_pack04.js)
   > `唔……鹿先生带熟人来了。`（L116）
   > `甲虫大爷换完新衣裳走远了……`（L548）
   > `嘘——瞧草丛里那两只竖耳朵的松鼠，已经准备拎包入住了。`（L567）
   > `各位乐手别愣着，今晚第一声标准音归这位灰羽首席敲！`（L287）
   *诊断*：把精灵森之都写成了《疯狂动物城》加《宫崎骏低龄绘本》，“鹿先生”“甲虫大爷”“拎包入住”全员串台。

4. **把 `mythic_omen` 顶级预兆写成睡前童话** — [seed_dawncrest_court_pack03.js:401](../../src/content/quest_packs/seed_dawncrest_court_pack03.js#L401), [L436](../../src/content/quest_packs/seed_dawncrest_court_pack03.js#L436)；[seed_freeport_harbor_pack02.js:68](../../src/content/quest_packs/seed_freeport_harbor_pack02.js#L68)
   > `那尊老石像守了百年城防，今晚倒学会拿翅膀当屏风了……`（pack03:401）
   > `守塔老工匠看完信直笑，还把半夜敲钟的木槌裹了一层软羊皮，生怕震着小家伙！`（pack03:436）
   > `瞧那只发光的小鳐鱼，拿旧船铜铭牌当挡风门呢。`（pack02:68）
   *诊断*：全游戏最稀缺的 `mythic_omen`（每世界唯一）理应唤起类似《怪物猎人》古龙异象或《巫师》异兆的敬畏与寒意，结果 5 条预兆里有 2 条揭晓出来是“给小鸟/小鱼挡风取暖”，1 条把地底熔岩巨龟叫成“老寿星”([pack05:562](../../src/content/quest_packs/seed_ironvein_forge_pack05.js#L562))。

5. **懂礼貌的“小矿工松鼠 / 丢雪球雪猿妈妈 / 交租河狸小坝主 / 卷成春卷的小鹿 / 助教小甲虫 / 验币海鸥”**
   > `小甲虫嘴边挂着金亮铜屑，肚皮鼓得像颗小铃铛。` / `写信向伯爵借它驻塔当校准助教`（[pack03:72,125](../../src/content/quest_packs/seed_dawncrest_court_pack03.js#L72)）
   > `可要是把坡面全铲平了，树上那窝小矿工今晚就得挨冻。`（[pack05:270](../../src/content/quest_packs/seed_ironvein_forge_pack05.js#L270)）
   > `不是劫掠者也不是攻城怪，就是位带娃熬寒冬的老邻居。`（[pack06:347](../../src/content/quest_packs/seed_frostgate_watch_pack06.js#L347)）
   > `我就请他脱靴子自己量量水深，顺便请小坝主拍他一脸水！`（[pack09:344](../../src/content/quest_packs/seed_caravan_routes_pack09.js#L344)）
   > `噗哈哈，你看它把自己卷成春卷了！……意思是嫌单盖一条毛毯不够挡北风，催你这位营地主人赶紧动手给麦苗搭屋顶！`（[pack11:342](../../src/content/quest_packs/seed_followup_echoes_pack11.js#L342)）
   > `不愧是我喂大的验币官，一嘴就把整窝假银币全抖落出来了！`（[pack02:210](../../src/content/quest_packs/seed_freeport_harbor_pack02.js#L210)）

---

### 病理 B：强行卡通闹剧与莫名其妙的 `failTo` 喜剧反转（严重度：极高）

在 67 次检定失败（`failTo`）分支中，**没有任何一次导致真正的战术劣势、伤亡、任务恶化或敌意升级**；相反，有超过 **20 条 `failTo` 分支**被硬拧成了**反物理、无厘头的《猫和老鼠》式巧合段子**——玩家检定失败后反而靠打喷嚏、打嗝、滑倒、被吸飞“歪打正着”捡到天大便宜：

1. **酒馆干杯震飞方冻进嘴 + 打嗝开夜视（用户点名原句）** — [seed_artisan_guilds_pack10.js:357](../../src/content/quest_packs/seed_artisan_guilds_pack10.js#L357), [L375](../../src/content/quest_packs/seed_artisan_guilds_pack10.js#L375)
   > `这锅猫眼夜视药剂非但没炸，反倒结成了方方正正的软冻——隔壁酒馆一碰杯，它们就在桌面上排队翻跟头！`（L357）
   > `隔壁酒馆突然爆出一声齐吼干杯，琥珀方冻直接弹进了我嘴里——薄荷柑橘味，打了个嗝后连暗处木纹都看得清清楚楚。`（L375）

2. **鱼汤铺传声筒招来四条端饭碗的采珠舢板** — [seed_followup_echoes_pack11.js:72](../../src/content/quest_packs/seed_followup_echoes_pack11.js#L72), [L74](../../src/content/quest_packs/seed_followup_echoes_pack11.js#L74)
   > `顺手抄起堤边的黄铜传声筒吼了一嗓子，没承想那只铜筒自带鱼市开饭的颤音——远处又有四条采珠舢板端着饭碗兴冲冲划了过来。`（L72）
   > `再吹下去连对面修船厂的铆工都要划澡盆来蹭汤喝了！`（L74）

3. **无厘头“喷嚏 / 打嗝”万能巧合器（全库共 11 次喷嚏 + 9 次打嗝！）**
   > `学鹿叫学成了大喷嚏。白鹿叼起艾兰妮的帽子跑到树下，扣在了一处冒水的石缝上。`（[pack01:84](../../src/content/quest_packs/seed_unique_scenarios_pack01.js#L84)）
   > `它自己滚到车尾，还打了个香草味的嗝！` / `你刚才那声像求偶吧？它送了你一团酵种！`（[pack01:199,221](../../src/content/quest_packs/seed_unique_scenarios_pack01.js#L199)）
   > `领头雪橇犬冲着货板打了个带火星的大喷嚏，反倒把冻硬的熏鱼干烘出了肉香。`（[pack06:77](../../src/content/quest_packs/seed_frostgate_watch_pack06.js#L77)）
   > `我踩断松果惊了跟来的箱怪，它打了个响嚏喷出三颗亮铜扣；树上的喜鹊见扣眼馋，当场丢下钥匙俯冲下来换货。`（[pack07:84](../../src/content/quest_packs/seed_wilderness_luck_pack07.js#L84)）
   > `你看他憋喷嚏憋得胡须都翘起来了！`（[pack09:205](../../src/content/quest_packs/seed_caravan_routes_pack09.js#L205)）
   > `梅芙憋气太久漏出一声响嗝，引得巡查官提灯照了过来。幸亏梅芙急中生智拍惊了系缆桩上的胖海鸥`（[pack11:206](../../src/content/quest_packs/seed_followup_echoes_pack11.js#L206)）

4. **反物理卡通滑稽事故**
   > `我拿汤勺一别，好家伙，连勺带我工具带上的铁环全吸一块儿了，拽得我脚后跟都落不了地！等等……先别扯！你看汤勺把儿停的位置，斜上三十度，纹丝不动！这不正是我在裂谷里摔下来的那条倒悬风洞吗！`（[pack08:209](../../src/content/quest_packs/seed_deepwell_surface_pack08.js#L209)）
   > `它嫌咱们吵，拿钟壳拱你那一下，力道比老拓工推棕刷还匀称，连最细的支流暗纹都印上去了！`（[pack07:529](../../src/content/quest_packs/seed_wilderness_luck_pack07.js#L529)）
   > `噗——你这是穿斗篷还是钻麻袋，手肘怎么从领口冒出来了？等等，别动！你腰上那包热烤栗子刚才滑进第三只袖子里了`（[pack10:73](../../src/content/quest_packs/seed_artisan_guilds_pack10.js#L73)）
   > `我刚张嘴吸了口冷气，铁勺就把胡子焊死了！`（[pack06:65](../../src/content/quest_packs/seed_frostgate_watch_pack06.js#L65)）
   > `结果掏出一只横着躲荫凉的铁壳溪蟹，大鳌正好夹住托尔加凑过来的胡子尖`（[pack11:484](../../src/content/quest_packs/seed_followup_echoes_pack11.js#L484)）

*深层病根*：玩家点开一个 `[潜行]` 或 `[自然]` 检定，期待的是角色扮演的风险与分叉后果（被守卫盘问、惊动敌对生物、失去信任、被迫另辟险路），而不是每次失手都触发一段周星驰无厘头式“滑倒撞出神迹”。这让技能检定彻底失去紧张感，也让文本读起来荒诞轻浮。

---

### 病理 C：矫枉过正的怪诞谜语与绘本口语标题（70% 不合格）

为了逃避“XX的YY”偏正短语，全库 43 条标题大面积落入**四大病态公式**（总计 30 条 `FAIL`）：

| 病态标题公式 | 占比（占30条FAIL） | 典型反例（含用户点名项） | 为什么让玩家觉得“莫名其妙 / 幼稚” | 地道 RPG / 轻小说改法示例 |
| :--- | :---: | :--- | :--- | :--- |
| **C1. 低幼绘本拟人句**（主语+可爱动作+了） | 9 条 | `藤桥今天闹脾气`、`面粉长腿了`、`石头会唱歌`、`鹿角上长蘑菇了`、`猫头鹰借走了音叉`、`小鹿把毛毯叼走了`、`跟着松鼠找矿`、`驮牛先摁了手印`、`新水闸唱跑调了` | 活像《小熊维尼》或幼儿园绘本目录，与剑与魔法的奇幻冒险世界彻底违和 | 《北渡粮荒》《十二枚反凿印》《林道禁音》《霜原遗孤》 |
| **C2. 莫名其妙奇闻/物理怪句**（死物做出荒诞行为） | 8 条 | **`烧瓶里的药水变方了`**、`风箱咳出了和弦`、`冷铁砧在冒汗`、`箱子比我先跑了`、`铅锤浮在半空`、`井口风是朝上吹的`、`鲁特琴自己举了牌`、`林子突然不响了` | 像朋友圈冷知识标题或 AI 随机拼接的怪句；玩家在任务栏里看到只觉得一头雾水 | 《地底移脉》《深井逆风》《浮石裂谷测绘》《百步死寂》 |
| **C3. 刻意避“的”生造的断句谜语** | 7 条 | **`滴水兽朝里看`**、**`两枚家徽一辆车`**、**`雾钟慢半拍`**、**`退潮前别拔塞`**、**`空泊位系着缆`**、`半截灯芯够亮了`、`海鸥不收假币` | 为了不写“的”字强行压成怪异短句，读音拗口、语意不明、装神秘反显傻气 | 《七号泊位暗缆》《灰鸥三号残铭》《双徽之争》《外礁短芯灯》 |
| **C4. 情景喜剧 / 琐碎家务吐槽句** | 6 条 | `汤勺粘在胡子上`、`别拿晶石垫桌脚`、`替石像擦靴子`、`谁把钟摆啃了`、`斗篷怎么多只袖子`、`去雪地认靴印` | 毫无史诗感、神秘感或委托感，读完根本不想接这个任务 | 《北境寒哨》《军械库雪痕》《东栈桥假筹案》 |

**对比标杆**：为什么全库仅有的 4 条 `PASS` 标题（《退潮之后》《背着钟壳的蟹王》《寄存了三年的靴子》《最后一块渡板》）和最接近 `PASS` 的《北脊蓝烽》（原《第三座烽火偏蓝》）读起来极其舒服？
因为地道 CRPG / MMORPG / 轻小说标题的核心从来不是“禁止用`的`字”或“硬写搞笑句子”，而是**用凝练的名词性意象或悬念事件短语，直指矛盾核心，把戏留给正文，不要在标题里讲冷笑话**！

---

### 病理 D：零危机的“合家欢过家家”单一生态与创意同质化

如果玩家连续玩完 Round Q1 这 39 条支线，他对《烬冠之门》世界的体感不会是“危机四伏、充满传奇与暗流的异世界大陆”，而会是**“《动物森友会》换了个中世纪皮肤”**：

1. **零威胁、零恶人、零流血、零背叛**：
   - 全库 196 个演出节点中，**`combat` 节点数 = 0**。
   - 哪怕是“王都派系紧张（`factionTension >= 2`）”，讲的竟是姐弟俩都很孝顺、争着给胖猎犬喂羊肉派（`dc_carriage_double_crest`）。
   - 哪怕是“盗猎/走私/假币”，跑船掮客薇拉被海鸥啄一下就补双倍银币灰溜溜跑了（`fp_gull_fake_coin`）；没有任何盗贼团、地下教派、腐败贵族、失控遗迹、黑市掮客、真正伤人的魔物或背信弃义的委托人。
   - 131 个结局中 **119 个（90.8%）声望为正**，**114 个（87.0%）带感叹号欢呼**，哪怕标榜“温情与灰度”，几乎所有矛盾最后都能靠“拿热果酒/面包/烤饼/肉派/笑声”完美和解。

2. **重度题材复读机：37.2% 的任务都在玩“声音/共振/跑调”梗**：
   - **16 条任务**（占 43 条的 37.2%！）核心机关全是“听音辨物/共振/唱歌/跑调”：`salt_notches`（罗盘船笛）、`milk_tooth`（乳牙银铃）、`left_stamp`（唱歌石门楣）、`fp_fog_bell_halfbeat`（慢半拍雾钟）、`dc_missing_pendulum_bite`（钟摆消音）、`wb_owl_stole_tuning_fork`（猫头鹰音叉）、`wb_silent_cicada_ring`（吸音蝉壳）、`iv_bellows_cough_harmonics`（风箱和弦）、`iv_cold_anvil_sweat`（贴砧听音）、`wl_anvil_under_waterfall`（水下铁砧钟音）、`wl_crab_wearing_crown`（芦苇共振钟壳）、`dw_wind_blows_upward`（哨牌敲拍）、`ag_lute_hummed_at_bid`（双琴共鸣）、`ag_east_sea_celadon_crack`（青釉杯沿合音）、`fe_pearl_boats_jammed`（水下响螺+鱼汤铜筒）、`fe_sluice_sings_offkey`（跑调水闸）——再加上 SKILL 示范里的 `whistling_kettle`（吹口哨铜壶）！

3. **NPC 模板化声口：62.8% 的人一见面就喊“嘘/别动/快拦住”**：
   - 全库 43 个开场首拍，**9 条以`嘘`开头**，**18 条以`别…/先别…/慢点…/站住…/快…/停步…`开头**（合计 27/43 = 62.8%）。
   - 无论种族是精灵、矮人、半兽人、提夫林还是人类，无论职业是老兵、书记官、铁匠还是学者，绝大多数 NPC 说话都像同一个人格：亢奋、话痨、爱用破折号+感叹号+“噗/哈哈/嘿/好家伙”、动不动请你喝麦酒/热果酒（`麦酒` 45 次、炖/烤/汤 95 次）。

4. **顶级稀缺层级的尊严被掏空 + 奖励严重撞车**：
   - 10 条 `unique_scenario` 里混入了“害羞宝箱怪”“鹿角长蘑菇”“听青瓷开片声”；5 条 `mythic_omen` 里混入了“小鳐鱼挡风”“滴水兽护小鸟”“铁砧泡手池”。
   - 131 个结局高度复用少数低阶日常奖励：`rew_rel_t3_ember_surface_signet` 重复 **14 次**、`rew_lif_t0_stone_hearth_sourdough`（酸面包！）重复 **13 次**；Pack 10 的 `ag_lute_hummed_at_bid` 和 `ag_east_sea_celadon_crack` 甚至出现**三条不同结局发完全同一个奖励 ID**的敷衍现象。

---

### 病理 E：引擎与校验器的结构性“逼疯”机制（Structural Constraints）

这不仅是文案作者的问题，**现行代码与校验规则本身在物理层面逼着作者产出啰嗦、无战斗、满屏萌宠与铁凿的童话文本**：

| 代码/校验约束 | 精确源码坐标 | 实测副作用（证据链） |
| :--- | :--- | :--- |
| **1. NPC 单句强制 `50–120` 字下限** | [QuestVoice.js:38](../../src/domain/quests/seed/QuestVoice.js#L38)<br>`requireText(d.text,50,120,'spoken line')` | 全库 196 拍最短 66 字、均值 **85.8 字**。严肃冷峻的 CRPG 角色本该说出“刀收起来。再近一步我放箭。”（12字）或“他死了，袋子别碰。”（9字），但 50 字硬门槛逼得每个角色都必须废话连篇、自我解释、狂加感叹词凑字数！ |
| **2. 检定词表仅 4 技能 + 1 物品（`chisel` 铁凿）** | [QuestVoice.js:2-3](../../src/domain/quests/seed/QuestVoice.js#L2-L3)<br>`skills={perception,persuasion,stealth,nature}`<br>`items={chisel:'铁凿'}` | 彻底缺失 `intimidation`（威吓）、`deception`（欺瞒）、`insight`（洞悉）、`arcana`（奥术）、`athletics/might`（体魄/强袭）、`tactics/combat`（武艺）。结果全库 67 次检定里 **`nature` 高居榜首（15次）** 逼出满屏小动物，**`chisel` 铁凿被硬塞进 11 条不同任务**逼出满屏敲石修槽！ |
| **3. `combat` 被 `SeedQuestSchema` 白名单漏掉 + 禁暗示战斗** | [SeedQuestSchema.js:156-157](../../src/domain/quests/seed/SeedQuestSchema.js#L156-L157)<br>`['investigation','discovery','escort','craft','stealth']`（**缺少 `combat`！**）<br>+ [SKILL.md:115,125](../SEED_QUEST_AUTHORING_SKILL.md#L115) | 规范严禁 `encounter` 模型暗示已接入战斗逻辑，Schema 连非对话节点验收白名单都漏掉了 `'combat'`。导致作者摆出宝箱怪、滴水兽、白毛雪猿、熔岩巨龟、晶壳蟹王、北境霜狼等战斗系模型时，**唯一合规写法就是把它们全写成温顺无害的萌宠**（0/196 战斗节点）！ |
| **4. 每拍强制填写 `clueFlavorZh`（8–120 字）** | [QuestVoice.js:36](../../src/domain/quests/seed/QuestVoice.js#L36)<br>`requireText(s.clueFlavorZh,8,120,'clueFlavorZh')` | 即使是纯对峙、谈判、情感抉择节点，也被迫塞入一条物证黄字，导致作者反复编造“老狗下巴搁绒垫哼哼”“海鸥在酒龙头理羽毛”“小鹿晃白耳朵”等装饰性萌化废笔。 |
| **5. 每次检定强制不同 `failTo` + 禁止常规失败惩罚** | [SeedQuestSchema.js:122](../../src/domain/quests/seed/SeedQuestSchema.js#L122)<br>`c.failTo!==c.to&&c.failTo`<br>+ [SKILL.md:60](../SEED_QUEST_AUTHORING_SKILL.md#L60) | 硬性要求每个检定都必须写一个独立且“不能只是失败重试、要有尴尬新线索/偏门配方”的 `failTo` 节点，直接催生了全库 20+ 个“打喷嚏/打嗝/滑倒/吸勺子歪打正着”的荒诞闹剧！ |

---

## 四、根因追责图（Root Cause Map：规范与代码如何精确毒害 Session 3）

下表逐条定位 **`SEED_QUEST_AUTHORING_SKILL.md`、`02_mmorpg_isekai_quest_corpus.md`、`QuestVoice.js`、`SeedQuestSchema.js`** 中导致 Session 3 全面童话化/怪诞化的原句，供 Astra 定点拆除毒源：

| 毒源编号 | 源头精确位置与原句 | 传导到 Session 3 的直接灾难 | Astra 修复建议（v3.0 规格方向） |
| :--- | :--- | :--- | :--- |
| **RC-1（毒标题公式）** | [SKILL.md:14-18](../SEED_QUEST_AUTHORING_SKILL.md#L14-L18)<br>• 限制 `克制意象型（每包最多 1 条）`<br>• 正面示范：`面粉长腿了`、`石头会唱歌`、`池塘搬家`、`锅里下雪了`、`别回头，看鹿` | 强迫作者每包至少造 3 条口语奇闻/绘本拟人句，导致 **71.8% Round Q1 标题 `FAIL`**，直接催生《烧瓶里的药水变方了》《藤桥今天闹脾气》《两枚家徽一辆车》《滴水兽朝里看》 | **彻底删除**“每包最多 1 条意象型”限制与全部低幼示例。确立 **70% 凝练奇幻事件/悬念名**（如《退潮之后》《北脊蓝烽》《七号泊位暗缆》《寄存了三年的靴子》《背着钟壳的蟹王》）+ **30% 接地气委托/行话名**（如《买柴火送胡椒》《悬赏：断脊雪猿》），**严禁**儿童拟人句与无厘头奇闻句 |
| **RC-2（100%合家欢情绪配额）** | [SKILL.md:33-39](../SEED_QUEST_AUTHORING_SKILL.md#L33-L39)（源自 [02_corpus:209-222](02_mmorpg_isekai_quest_corpus.md#L209-L222)）<br>• 25% 市井喜剧 + 25% 生态奇观 + 20% 手艺突破 + 20% 隐秘奇遇 + 10% 温情与灰度<br>• 明确写：`给双方各一个说得通的愿望`、`不要求每条都有苦主` | **0% 危险、0% 恶人、0% 派系阴谋、0% 魔物威胁、0% 深井险情**。全大陆变成“大家都是好人，全靠幽默和解”的过家家游乐场 | 重建**成人奇幻冒险光谱（每 20 条）**：<br>• **25% 魔物讨伐/荒野险情/深井异象**（真危险、真猎杀或惊险脱身）<br>• **25% 派系暗流/黑市罪案/宫廷博弈**（贪婪、欺诈、走私、背叛、站队代价）<br>• **20% 古遗迹/秘境奇遇/超凡奇观**（厚重神秘、敬畏感、不可逆发现）<br>• **15% 沉重抉择/边防人情/老兵余烬**（如《北脊蓝烽》《寄存了三年的靴子》）<br>• **15% 黑色幽默/市井机锋/匠人执念**（限成人机智，**严禁低幼童话与蠢萌闹剧**） |
| **RC-3（单一样板毒示范）** | [SKILL.md:67-99](../SEED_QUEST_AUTHORING_SKILL.md#L67-L99)<br>唯一可执行样板 `whistling_kettle`（《别碰那只铜壶》）：蓝雀藏水壶唱歌、吹跑调找回蜂蜜酥 | LLM 强模仿唯一代码示范，直接把“躲在物体里的小动物 + 唱歌 + 失手找回点心”批量克隆出 15+ 条萌宠任务 | **立刻撤换 `whistling_kettle`**，改用一条具备真实危机、利益纠葛、短促凌厉对白与冷酷/灰度抉择的示范任务（或直接指向《北脊蓝烽》《寄存了三年的靴子》+ 一条港口黑市/魔物悬赏示范） |
| **RC-4（声音梗强引导）** | [SKILL.md:41](../SEED_QUEST_AUTHORING_SKILL.md#L41)<br>`先写下……“我离开后还会记住哪一个声音”` | 造成 **16/43 (37.2%)** 任务沉迷声音/共振/唱歌/跑调机关，题材严重同质化 | 改为开放式五感与记忆锚点（“离开后留下什么不可逆的后果、谁因此欠你人情或记恨你”），**禁止**每包超过 1 条声学主题 |
| **RC-5（失手变搞笑神迹）** | [SKILL.md:60](../SEED_QUEST_AUTHORING_SKILL.md#L60) & [02_corpus:251-253](02_mmorpg_isekai_quest_corpus.md#L251-L253)<br>`让失手触发尴尬的新线索、临时伙伴或偏门配方` / `把 failTo 写成喜剧意外` | 催生 20+ 条反物理滑稽闹剧（方冻弹进嘴、鱼汤喇叭、汤勺吸飞指暗洞、箱怪打喷嚏吐扣） | 改写 `failTo` 原则：**失手必须带来真实代价或局势升级**（暴露行踪被迫硬闯/交封口费/失去更优线索/NPC 翻脸提价/付出声望或装备损耗），绝不允许“检定失败反而比成功更赚的傻乐巧合” |
| **RC-6（50字下限+窄词表+禁战斗）** | [QuestVoice.js:2-3,36,38](../../src/domain/quests/seed/QuestVoice.js#L2-L3)<br>[SeedQuestSchema.js:156-157](../../src/domain/quests/seed/SeedQuestSchema.js#L156-L157) | ① 50字下限毁掉冷峻简短台词；<br>② 仅4技能+铁凿逼出大量 `nature` 动物与 `chisel` 敲石头；<br>③ 禁暗示战斗+白名单漏 `combat` 把所有魔物阉割成宠物 | ① 将 `spoken line` 下限放宽至 **18–120 字**（允许短促犀利台词）；<br>② 扩充检定词表：增加 `intimidation`（威吓）、`deception`（欺瞒）、`insight`（洞悉）、`arcana`（奥术）、`might`（强袭/体魄）及多种探索物证/道具；<br>③ `SeedQuestSchema` 非对话白名单补入 `'combat'`，明确支持叙事级冲突/埋伏/负伤与真战斗挂钩；<br>④ 允许纯对白交锋拍的 `clueFlavorZh` 改为环境神态/氛围描写或可选 |
| **RC-7（`tier` 定位与文本脱节）** | [SKILL.md:110](../SEED_QUEST_AUTHORING_SKILL.md#L110) 仅给 1 行说明，未强制各 `tier` 的基调下限 | `mythic_omen` 写小鸟小鱼，`unique_scenario` 写害羞宝箱怪与听瓷器响 | 硬性锚定层级门槛：**`mythic_omen` 必须有世界级异象与不安/敬畏感**（禁止萌宠/闹剧）；**`unique_scenario` 必须具备稀缺传奇感、隐秘圈子或不可替代的宿命发现**（禁止日常琐事） |

---

## 五、全库仅存的三座灯塔：什么才是对的味道？

必须公允指出，即便在被毒化的 v2.1 规范和 50 字下限双重束缚下，全库仍有 **3 条任务** 突围而出，证明这套引擎框架**完全能写出成熟、克制、有余味的奇幻 RPG 佳作**：

1. **[seed_frostgate_watch_pack06.js](../../src/content/quest_packs/seed_frostgate_watch_pack06.js#L386-L500) · `fg_third_beacon_blue`（《第三座烽火偏蓝》→ 建议名《北脊蓝烽》）**
   - **为什么成功**：真正像《巫师 3》或《冰与火之歌》守夜人的氛围——大雾雪夜、停用二十年的旧烽火盆亮起巴掌高的青蓝铜盐火、十九道旧刻痕旁新添的第二十道冰爪痕、留在冰裂北侧二十年未归的斥候故人。零笑话、零萌宠、零说教，余味沉静而锋利。
2. **[seed_deepwell_surface_pack08.js](../../src/content/quest_packs/seed_deepwell_surface_pack08.js#L276-L414) · `dw_boots_for_floor_twenty`（《寄存了三年的靴子》）**
   - **为什么成功**：纯正的异世界冒险者公会质感——满三年零一天到期的十九号铁柜、失踪先驱者留下的防滑钉靴与暗河水尺、凑十八枚银币去十九层滑石坡救同伴的新手小队。有死亡阴影、有冒进担忧、有冒险者之间的托付。
3. **[seed_unique_scenarios_pack01.js](../../src/content/quest_packs/seed_unique_scenarios_pack01.js#L5-L67) · `salt_notches`（《退潮之后》）**
   - **为什么成功**：扎实的海港悬疑与真实代价——暴雨夜失明老领航员、七条失踪船的公会封口旧账、领人回港必然引来采珠船毁礁的两难。

此外，**`fp_seventh_mooring`**（水下藏匿无证救生艇）、**`fg_empty_saddle_returns`**（老斥候与伤狼崽）、**`dw_wind_blows_upward`**（三十七层失联测风队空吊笼报信）这 3 条的骨架也很接近成熟水准，只要改掉怪标题、砍掉个别喜剧噪点，即可进入第一梯队。

---

## 六、给 Astra 的分批返工优先级建议（Remediation Roadmap）

1. **P0（先修根因，绝不在旧规范下返工）**：
   - 升级 `docs/SEED_QUEST_AUTHORING_SKILL.md` 至 **v3.0**：删除 `whistling_kettle`、删除“每包最多 1 条意象标题”与低幼例题、重设含危险/阴谋/魔物/灰度的情绪配额、重写 `failTo` 代价法则、设立**低幼/童话/无厘头闹剧负面清单**（禁害羞魔物、禁死物闹脾气、禁喷嚏打嗝巧合破案、禁动物拟人称呼如“鹿先生/小矿工/小坝主/验币官”）。
   - 升级 `src/domain/quests/seed/QuestVoice.js` 与 `SeedQuestSchema.js`：放宽 `spoken line` 下限至 18 字、补全 `intimidation / deception / insight / arcana / might` 检定与多样道具、将 `'combat'` 纳入非对话白名单。
2. **P1（全包推倒重写的重灾区 — 14 条优先替换）**：
   - **Pack 03 晨冠王都（4/4 全重写）**：从“烤饼/胖狗/小甲虫/护鸟滴水兽”彻底替换为王都应有的**贵族继承黑幕、税务腐败、圣堂异端秘闻、王城地下暗渠危机**。
   - **Pack 04 翡翠白桦（4/4 全重写）**：从“闹脾气藤桥/鹿先生/音叉猫头鹰/松鼠拎包入住”彻底替换为精灵森盟应有的**盗伐者与林卫血仇、古树寄生瘟疫、死寂林道真猎手、月井失窃**。
   - **Pack 07 `wl_chest_walked_first` + Pack 10 奇匠行会（3/4 重写）**：立刻清除用户点名的害羞宝箱怪与翻跟头方冻，补足真正危险的荒野奇遇与行会技术窃密/走私/禁忌炼金事故。
   - **Pack 02 自由港（3/4 重写）**：保留 `fp_seventh_mooring`（改名），将另外 3 条重写为**真私铸假币案（去海鸥）、海难幽灵雾钟真预兆（去幼鳐）、黑市走私船货劫案**。
3. **P2（剩余 12 条 `REWRITE` 与 14 条 `REVISE` 手术）**：
   - 重写 Pack 05（铁脉 3 条）、Pack 06（霜门 2 条，改写为真正的北境魔物巡逻与补给截杀）、Pack 08（浮空铅锤）、Pack 09（驮牛 + 河狸渡板——保留《最后一块渡板》好标题重写剧情）、Pack 11（小鹿春卷 + 跑调水闸）、Pack 01（`wet_flour`）。
   - 对 14 条 `REVISE` 任务统一重命名 + 切除卡通 `failTo` + 拉高冲突密度与结局差异度（同时清理同一任务三结局发相同奖励的偷懒写法）。

# 后续 Astra (`01a277a9`) 复用评审与系统演进 TODO 清单

> 更新时间：2026-12-15 15:56  
> 关联保留会话：`01a277a9-6c87-7961-977f-9a0d05663f25`（已原生 compact，命名 `dod-astra-architect-main`，详见 [ASTRA_SESSION_REGISTRY.md](ASTRA_SESSION_REGISTRY.md)）  
> 前置进度：Session 3 Round Q1 **已交付并合入 `main`**（10 包 / 39 条剧情 / 117 结局，全 6 项门禁 0 违规）；等待 Session 2 完成 Waves 11–16 全量资产（或由用户确认先启动 TODO 1+2）。

---

## TODO 1：Session 3 Round Q1 文风复盘、全套真实语料校准与 Skill 重构（高优阻断：未过关前暂不开 Round Q2）
- **状态**：Round Q1（`pack02`..`pack11`，39 条剧情）已合入并由用户抽检；**用户明确指出当前文风与命名不合格**，必须先由 Neon subagent 补充收集穿越日漫轻小说文本 + 真实 RPG 任务剧情与命名语料（`docs/narrative_reference/03`–`05`），再整包交给 Astra (`01a277a9`) 彻底重构规范、校验器与写作示范。
- **用户逐条原话批评与根因**：
  1. **过于幼稚、像童话**：例如《箱子比我先跑了》里的“林子里的灰喜鹊刚抢走了它的黄铜锁匙，小家伙觉得自己没扣好衣裳，羞得直往石头缝钻呢”——拟人化低龄绘本腔严重，失去成人向奇幻 RPG 与日漫穿越轻小说的真实冒险质感与分量。
  2. **强行搞笑、莫名其妙**：例如《烧瓶里的药水变方了》里的“隔壁酒馆突然爆出一声齐吼干杯，琥珀方冻直接弹进了我嘴里——薄荷柑橘味，打了个嗝后连暗处木纹都看得清清楚楚”——卡通闹剧式失手旁路出戏，破坏世界观沉浸感。
  3. **任务标题莫名其妙**：例如《滴水兽朝里看》《两枚家徽一辆车》《烧瓶里的药水变方了》《雾钟慢半拍》《退潮前别拔塞》《空泊位系着缆》——为避开“XX的YY”偏正短语而矫枉过正，集体滑向怪诞脑筋急转弯/故弄玄虚的怪标题（根源也包括 v2.2 Skill 示例里自带的《面粉长腿了》《锅里下雪了》《池塘搬家》带偏了 Session 3）。
  4. **引擎硬限制导致对白写满**：`src/domain/quests/seed/QuestVoice.js` 强限 `spokenLineZh >= 50` 字，导致 NPC 无法像 BG3 / 巫师3 / 芙莉莲 / 刀剑神域那样说短促有力、留白克制的 10–40 字对白。
- **补充语料底座（3 路 Neon subagent 并行收集中）**：
  - `docs/narrative_reference/03_isekai_lightnovel_corpus.md`：穿越日漫/轻小说（刀剑神域、转生史莱姆、Overlord、记录的地平线、盾之勇者、香格里拉·边境、无职转生、格林姆迦尔、芙莉莲、迷宫饭）真实文本、篇章/事件命名与克制幽默/冒险张力范式；
  - `docs/narrative_reference/04_real_rpg_quest_transcripts.md`：BG3 / 巫师3 / 魔兽世界 / FF14 / 上古卷轴5 / 天国：拯救 / 怪物猎人 80+ 真实官中任务标题与多轮短句对白原稿；
  - `docs/narrative_reference/05_round_q1_tone_postmortem.md`：Round Q1 全 43 条任务的逐条标题与文风病理诊断 + Skill 根因追溯。
- **产出**：由 Astra (`01a277a9`) 结合 `01`–`05` 全部语料、Round Q1 实际成稿与用户反馈，彻底重构 `docs/SEED_QUEST_AUTHORING_SKILL.md`（v3.0）、`QuestVoice.js` 字数与文风规则、示范样本与 Round Q1 精修/重写清单，在文风完全校准前不开 Round Q2。

---

## TODO 2：支线任务宏观拓扑升级（独立任务 / 多任务串联系列 / 时效性任务）
- **核心问题**：核查现有 `SeedQuestSchema` / `WorldSeedQuestDirector` / `QuestWorldBinder` / `SEED_QUEST_AUTHORING_SKILL.md` 对以下三类任务形态的支持是否完整：
  1. **独立任务（Standalone）**：单篇自洽、可独立触发完结的支线或奇遇。
  2. **多任务连续系列（Multi-Quest Arc / Series）**：不仅限于单条任务内部多阶段，而是由 **多条先后衔接的独立任务（A → B → C）** 组成的长线系列（支持跨数个游戏日冷却/延迟、跨主城与私人荒野演化、基于上一篇具体结局分支开启不同下一篇、香格里拉式连环独特剧情线），明确区别于零散 `afterHook` 彩蛋，具备系列归属、阶段演化与防断链校验。
  3. **时效性任务（Time-Sensitive / Expiring / Windowed）**：支持明确时间窗口与截止期限（例如“下次退潮前 / 3 个游戏日内 / 庆典闭幕前 / 暴雪封路前”），**超时不卡死在任务栏**，而是自动触发自然的“错过/未干预世界后果”（`expiredAftermath` / 替代后续钩子），并有清晰的 HUD/手札紧迫感提示。
- **产出**：由 Astra (`01a277a9`) 设计并实现缺失的引擎与 Schema 字段，同步升级 `SEED_QUEST_AUTHORING_SKILL.md`、批量生产 workflow 与 `npm run eng:quests` 自动门禁（含系列拓扑无环与超时分支可达性检验）。

---

## TODO 3：Session 2 全量完工后的零 Token 全库扫描 + 每类 1 件精抽（共 7 件）
- **触发时机**：Session 2 完成 Waves 11–16（全部 2,661 件 Voxel V3 资产合入 `main`）后。
- **省 Token 精准流程**：
  1. **全库自动化扫描（0 LLM Token）**：本地直接运行 `npm run eng:v3-scan -- --all-v3 --emit-plan docs/voxel_v3/ALL_WAVES_REMEDIATION_PLAN.md --emit-schedule docs/voxel_v3/all_waves_remediation_schedule.json`，十几秒全扫 2,661 件并生成零冲突 Session 2 返修排期。
  2. **每类抽 1 件给 Astra 精审（仅 7 件，极省 Token）**：从 Session 2 新产出的全部 **7 个资产类别**（建筑与室内、小道具/美食/遗物、家具与陈设、生物与骨骼、植被与地貌、装备与服饰、载具与机构）各抽 1 件代表资产，拍 WebGL2 实机图 + 对应源码交给保留的 Astra 会话 (`01a277a9`) 复核，校准扫描器阈值与盲区后，再将最终精简精准的返修单交回 Session 2 统一返工。

---

## 并行后台工厂跟踪（15 分钟自动守望）
- **Session 2（素材工厂 · Carbon Agent）**：`https://gemini.google.com/u/1/app/dfb4d6851cbc3290`（浏览器子代理 `f681978f`）— Waves 01–10（1,717 件）已上线，Wave 11 & Wave 12 全 9 门禁均已通过，当前正跑 Wave 13（`3/7` 子智能体运行中），完成后立刻导出 `voxel-v3-waves11-13-*.zip`。
- **Session 3（剧情工厂 · Carbon Agent）**：`https://gemini.google.com/u/1/app/32e80153cb90dc06`（浏览器子代理 `512050ff`）— **Round Q1 已圆满交付并合入 `main`**（`seed-quests-round-q1-6446811-to-3311e2e.zip`，10 包 / 39 条剧情 / 117 结局，全 6 项门禁与 21/21 集成测试通过），当前静待用户审阅与 TODO 1+2 架构升级后再开启 Round Q2。

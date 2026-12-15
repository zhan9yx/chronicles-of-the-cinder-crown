# 后续 Astra (`01a277a9`) 复用评审与系统演进 TODO 清单

> 记录时间：2026-12-15 15:00  
> 关联保留会话：`01a277a9-6c87-7961-977f-9a0d05663f25`（已原生 compact，命名 `dod-astra-architect-main`，详见 [ASTRA_SESSION_REGISTRY.md](ASTRA_SESSION_REGISTRY.md)）  
> 前置等待：Session 2 完成 Waves 11–16 全量资产 + Session 3（`https://gemini.google.com/u/1/app/32e80153cb90dc06`）交付 Round Q1 批量剧情包。

---

## TODO 1：Session 3 产出后，联同用户文风反馈做统一复盘与 Skill 迭代
- **触发时机**：Session 3 交付 Round Q1（10 个 Seed 剧情包 / 约 35–40 条剧情）并合入本地后。
- **审校重点（结合用户全部反馈）**：
  1. **文化语体**：确认主体大陆（90%+ 区域）稳定保持纯正西幻 CRPG（博德之门3 / 巫师3 / 天国拯救）+ 日式奇幻 RPG/MMO（FF14 / 魔兽世界 / 怪物猎人 / 香格里拉·边境）中文化语感，不滑向古风武侠腔；中式/东方风土仅作为特定东方飞地或远东旅商的点缀。
  2. **任务命名多样性**：拒绝清一色“XX的YY”偏正剧透短语，检查短促留白悬念型、口语幽默吐槽型、干脆直叙型、克制意象型的真实混搭效果。
  3. **去生僻词、去定语堆砌、学会留白**：淘汰生硬造词（如普通水手口中的“黄铜星盘”改为“铜罗盘”等常见词），削减连环“的”字修饰，表达留白不写满，把余味留给玩家。
- **产出**：对 Round Q1 实际成稿做抽检评议，升级 `docs/SEED_QUEST_AUTHORING_SKILL.md` 与 `QuestVoice.js` 校验规则，并把精修反馈同步给后续 Round Q2+。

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
- **Session 2（素材工厂 · Carbon Agent）**：`https://gemini.google.com/u/1/app/dfb4d6851cbc3290`（浏览器子代理 `f681978f`）— Waves 01–10（1,717 件）已上线，Wave 11 全 9 门禁已通过，正跑 Wave 12–13 并于 Wave 13 结束后吐包。
- **Session 3（剧情工厂 · Carbon Agent）**：`https://gemini.google.com/u/1/app/32e80153cb90dc06`（浏览器子代理 `512050ff`）— 已在 `任务`（Agent）模式成功克隆 `6446811` 并通读全部 v2.2 规范与语料，正推进 Round Q1（10 Carbon 并行 / 10 包 / 35–40 条剧情）。

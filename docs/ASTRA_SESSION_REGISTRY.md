# Preserved GPT 6.3 Astra (`xhigh`) Architecture Session Registry

本文件用于持久化登记本项目的核心 **GPT 6.3 Astra (`xhigh`)** 长期架构会话，确保在多次对话或上下文压缩后依然能够直接无缝复用上下文。

## 主架构师会话（Primary Architect Thread）

- **Session / Thread ID**: `01a277a9-6c87-7961-977f-9a0d05663f25`
- **Model / Effort**: `gpt-6.3-astra` · `model_reasoning_effort="xhigh"`
- **Rollout File**: `~/.codex/sessions/2026/12/15/rollout-2026-12-15T11-05-21-01a277a9-6c87-7961-977f-9a0d05663f25.jsonl`
- **已完成里程碑（均已验真合入 `main`）**：
  1. **Turn 1 (`f3a07ef`)**：Wave 01–02 建筑深度抽检 + 地形/城市自然融合引擎（`src/world/terrain/`）+ 程序化室内自然摆设引擎（`src/world/interior/`）+ The Seed / 香格里拉无限支线与独特剧情引擎（`src/domain/quests/seed/`）+ 3 个轻量运行适配器（`src/main.js` 净减 20 行）。
  2. **Turn 2 (`e47a8f8`)**：基于两份真实游戏语料库（[01_western_crpg_quest_corpus.md](narrative_reference/01_western_crpg_quest_corpus.md) + [02_mmorpg_isekai_quest_corpus.md](narrative_reference/02_mmorpg_isekai_quest_corpus.md)）重构任务语体 v2、四语域分离与 [SEED_QUEST_AUTHORING_SKILL.md](SEED_QUEST_AUTHORING_SKILL.md)；升级全 7 大类 [docs/voxel_v3_skills/](voxel_v3_skills/00_CORE_VOXEL_V3_AND_ADMISSION_STANDARD.md)（`00`–`07`）V3.1 标准并建成高速全品类返修扫描器 `npm run eng:v3-scan`；首次原生 Compact（`01a27845-f1ed-7a50-aefc-d586d47bb76b`）。
  3. **Turn 3 (`d28d3ba`，第二次原生 Compact `01a278f9-ab87-7d33-b76c-e27230bfa687`)**：基于 `03`–`05` 新语料库与用户批评校准 Quest v3.0（9 技能 / 8 物品、原生战术战斗节点 `SeedQuestCombat.js`、跨日分支系列 `QuestTopology.js`、限时自动过期后果 `QuestConsequences.js`、新增 `Pack12` 6 篇与 `SEED_QUEST_V3_REWRITE_BRIEF.md`，36/36 测试全绿；随后由氢模型吸收 GitHub 20 个写小说 Skill 升级为 **v3.1 自然中文意合节奏与零分号标准**）。
  4. **Turn 4 (`1b3d8af`，第三次原生 Compact `01a2791d-1457-7cb3-a9e7-9005650a473f`，带 `model_auto_compact_token_limit=230000` 护栏）**：交付 [ASSET_NEXTGEN_ARCHITECTURE_AND_PERF.md](ASSET_NEXTGEN_ARCHITECTURE_AND_PERF.md)、4 份 V3.2 扩展 Skill（`08` 巨构拼装、`09` 机械/布料/玻璃/水体、`10` 关节交互家具与储物、`11` 物种参数化生物动作）、11 个运行时核心模块与 `NextGenExemplarBuilders.js`；自由港真实 31 栋建筑在 Apple Silicon Balanced 档顶点直降 **85.8%**（`6,316,100 → 898,812`）、绘制批次直降 **61.4%**（`88 → 34`），39/39 联合测试与 ANGLE/SwiftShader 着色器编译全绿。
  5. **Turn 5（TODO 2.5，带 `model_auto_compact_token_limit=230000` 护栏，跑完即原生 Compact）**：落地两段式“先写纯故事 `.story.md` 再结构化”剧本流水线（[SEED_QUEST_SCRIPT_TEMPLATE.md](SEED_QUEST_SCRIPT_TEMPLATE.md)、`npm run eng:quest-scripts`、《猎杀裂颚狼》原稿对照）、Session 3 ↔ Session 2 专属素材申请与自动回退/热晋升链路（`QuestAssets.js`、`npm run eng:quest-assets` → `QUEST_CUSTOM_ASSET_REQUESTS.json`）、以及完整 8 种发现入口 / 6 态任务日志 / `[J]` 日志与右侧防剧透追踪 HUD（50/50 回归全绿）。
- **下一次预定复用时机（详见 [NEXT_ASTRA_REVIEW_TODO.md](NEXT_ASTRA_REVIEW_TODO.md)）**：
  1. **Session 3 Round Q1 落地后**：联同用户文风反馈（非偏正多样命名、常见词、去定语堆砌与留白、西幻/日式 RPG 语体）复盘成稿，并设计落地**独立任务 / 多任务串联系列 / 时效性限时任务**的完整 Schema、Director 与批量 Skill/Workflow；
  2. **Session 2 Waves 11–16 落地后**：先用 0 token 的 `npm run eng:v3-scan -- --all-v3` 秒扫全 2,661 件，再仅按 **7 大类每类抽 1 件（共 7 件）** 拍 WebGL2 图给本会话做省 token 校准精审。

## 标准续跑命令（带可写沙盒 + 230k 安全自动 Compact 上限，严防跃过 272k 翻倍计费线）

```bash
codex exec resume \
  01a277a9-6c87-7961-977f-9a0d05663f25 \
  -m gpt-6.3-astra \
  -c 'model_reasoning_effort="xhigh"' \
  -c 'model_auto_compact_token_limit=230000' \
  -c 'sandbox_mode="workspace-write"' \
  -c 'approval_policy="never"' \
  -o /tmp/astra_next_last_msg.md \
  - < /tmp/astra_next_prompt.md
```

> **成本红线（同步记录于 `CLAUDE.md`）**：GPT 系列超过 **272,000 tokens (`272k`)** 会触发长上下文 **2× 阶梯价**；命令行固定传入 `-c 'model_auto_compact_token_limit=230000'` 留足单轮缓冲，且每次大里程碑跑完后优先通过 `codex app-server` 执行 `thread/compact/start` 原生压缩后再开下一轮。
> 交互式终端中也可以直接运行 `codex resume 01a277a9-6c87-7961-977f-9a0d05663f25`。

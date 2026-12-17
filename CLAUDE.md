# Chronicles of the Cinder Crown — Project Agent Guidelines (`CLAUDE.md`)

## 1. GPT / Codex CLI Cost & Auto-Compact Redline (272k Pricing Cliff)
- **Pricing Cliff**: OpenAI GPT-5/6 family models (including `gpt-6.3-astra`) trigger **2× long-context pricing** once request context exceeds **272,000 tokens (`272k`)**.
- **Mandatory CLI Auto-Compact Cap**:
  - Whenever invoking `codex exec` or `codex exec resume` with any GPT model, **ALWAYS** pass a safe auto-compact threshold **below 272k** (recommended **`230000`**, max `240000` — leaving a 32k–42k single-turn headroom buffer so a large tool read never jumps past 272k before compaction fires):
    ```bash
    -c 'model_auto_compact_token_limit=230000'
    ```
  - Do **NOT** rely on setting `model_auto_compact_token_limit = 272000` right on the cliff edge (a single turn jumping from 265k → 285k still crosses 272k and pays 2× rates).
- **Mandatory Milestone Compaction**:
  - After every major multi-file milestone on a preserved Codex thread (e.g. `01a277a9-6c87-7961-977f-9a0d05663f25`), **immediately compact the thread** via `codex app-server` (`thread/compact/start`) before starting the next turn.
  - Keep unrelated workstreams separated cleanly (e.g. Quest/Narrative engineering vs. Voxel V3 asset QA) to keep context lean and avoid unnecessary token growth.

## 2. Subagent 唯一入口路由、缺口反馈与可拓展协议（所有开工子代理必读）

任何新开工的 subagent / 云端会话在修改文件或写代码前，**必须先按本节路由到唯一总控入口 [`docs/PRODUCTION_WORKFLOW.md`](docs/PRODUCTION_WORKFLOW.md) 的 `§0 唯一入口路由表`**，严禁跳过路由自行造轮子、硬塞不匹配流程或擅改核心引擎。

### 2.1 唯一入口与任务路由总览
1. **唯一总控入口**：[`docs/PRODUCTION_WORKFLOW.md`](docs/PRODUCTION_WORKFLOW.md)（查 `§0 路由表` 确认写锁、负载上限、必读 Skill 与验收门禁）。
2. **核心任务分流**：
   - **大建筑精雕 / 常规体素精细化（Session 2）** → `docs/PRODUCTION_WORKFLOW.md` → `docs/voxel_v3_skills/00_CORE_VOXEL_V3_AND_ADMISSION_STANDARD.md` + `15_LARGE_BUILDING_DETAIL_AND_REVIEW.md` + `18_REUSABLE_COMPONENTS_AND_ASSET_INTAKE.md`（每席严守 `production-load.mjs` 负载上限）。
   - **独立生物专场（30 族基础生物与变体）** → `docs/PRODUCTION_WORKFLOW.md` → `docs/voxel_v3_skills/17_CREATURE_FAMILIES_AND_VARIANTS.md` + `11` / `12` / `13` / `14`（先查已有 22 族实模与 `FamilyCatalog`，禁换色凑物种）。
   - **原子构件与交互拆件专波** → `docs/PRODUCTION_WORKFLOW.md` → `docs/voxel_v3_skills/16_ATOMIC_ASSETS_AND_INTERACTION_PORTS.md` + `18_REUSABLE_COMPONENTS_AND_ASSET_INTAKE.md`（空架与物品解耦，只交纯数据 `atomicSpec`）。
   - **剧情创作（先短篇小说，过审后再拆任务）** →
     - **Stage A 纯短篇小说创作**：[`docs/SHORT_STORY_CRAFT_SKILL.md`](docs/SHORT_STORY_CRAFT_SKILL.md)（按大背景写完整好看的短篇小说，不受任务引擎表单/拍数束缚）；
     - **Editorial Gate 择优筛选**：先按小说可读性、因果清晰度、人物活人感独立审稿，**未过审直接打回，不进入任务拆解**；
     - **Stage B 入选后任务拆解与入包**：[`docs/SEED_QUEST_AUTHORING_SKILL.md`](docs/SEED_QUEST_AUTHORING_SKILL.md) + [`docs/world_bible/REGISTRY_AND_SESSION3.md`](docs/world_bible/REGISTRY_AND_SESSION3.md) + `npm run eng:world` / `eng:quests`。
   - **通用世界设定与词条维护（氢模型 / 设定编辑）** → `docs/world_bible/REGISTRY_AND_SESSION3.md` → `src/content/world_registry/{00..40}` + `docs/world_bible/**`（先查重再立卡，保持自然中文，零 AI 电报体/生僻词堆砌）。
   - **展馆前端 / 移动端画廊与批注工具（`src/dev/**`、`*.html`）** → Google 官方前端设计规范 + `src/dev/showcase/**` + `tests/wp/L10-04/*` + `npm run build:pages`。
   - **核心代码库架构、接口拓展与引擎重构** → **仅限 Astra 主架构师线程（`01a277a9`）及其直派 Astra 子代理**（参考 `docs/PROJECT_ARCHITECTURE_AUDIT.md`）；**2026-12-17 23:53 起锁定 `方案 C+`（Godot 4.7 + Rust `gdext` + 现有 JS 离线资产工厂与轻量展馆）**，Astra 的详细方案由 **Gemini Web 专属 `Session 0`** 并行实现后打单 ZIP 交付，本机复验合入（详见 `AGENTS.md` §1–§2 与 `docs/architecture_research/10_*.md`、`11_*.md`）。

### 2.2 缺口与拓展分支必须主动反馈（严禁静默硬塞）
- 若当前任务**找不到对应的 workflow**，或**现有 workflow 缺少必要分支/工序**，subagent **不得私自凑合、跳步或另起野路子**：
  - 必须立即停止偏离操作并向主控/用户**显式反馈**，说明：① 缺失的 workflow 或需要拓展的分支；② 当前卡点与受影响范围；③ 建议新增的工序与验收方式。
- 由主控评估并交 Astra（若涉核心接口）或主控更新总控路由后再开工。

### 2.3 标准协议与交互端口均支持按需拓展（非封闭死表）
- 现有核心标准协议均为**开放可演进基线**，绝非永远锁死的封闭列表：
  - **标准交互端口**（`src/world/interaction/AtomicSpec.js` 当前 20 类端口 `display/surface/cargo/storage/input/output/fuel/seat/rest/station/counter/text/light/control/door/water/resource/passenger/helm/clue`）；
  - **玩法注册与生命周期端口**（`src/features/FeaturePlan.js`、`src/features/FeaturePorts.js`）；
  - **生物族群行为与外观契约**（`src/ai/ecology/FamilyProfile.js`、`FamilyCatalog.js`）；
  - **五层世界设定分类与来源类型**（`src/content/world_registry/**`、`WorldRegistry.js`）。
- 任何业务/素材/剧情 subagent 如发现现有端口、动作动词、族群字段或设定类型**无法自然表达新玩法/新交互**，**不得硬套错误类型或靠名字猜行为**，须提交结构化**接口拓展提案**（说明：业务场景、所需新端口/动词/数据结构、单人/联机权限与存档影响），统一由 **Astra** 在核心层评审、拓展并同步更新对应 Skill 与门禁。

### 2.4 核心代码库所有权红线（由 Astra 独家维护）
- **核心代码库不再由普通/内容/前端 subagent 改动，统一交由 Astra（`01a277a9` 及其直派 Astra 席位）维护**，覆盖范围：
  - `src/core/**`、`src/app/**`、`src/domain/**`、`src/network/**`、`src/ai/**`、`src/features/**`、`src/world/**`、`src/save/**`、`src/physics/**`、`src/contracts/**`、`src/main.js`（以及 `scripts/engineering/**` 中核心门禁逻辑）。
- 非 Astra subagent 如在核心层发现 Bug 或缺口，**只记录复现路径与证据并反馈主控转交 Astra**，严禁直接动手改核心代码。

## 3. Core Engineering & Safety Guardrails
- **Contract Lock**: NEVER modify frozen `src/contracts/**` (26/26 SHA-256 verified by `npm run eng:contracts`).
- **Parallel Cloud Factory Hygiene**: While Session 2 (`track/web-asset-factory`) runs Voxel V3 waves, do NOT edit `src/content/packs/**`, `scripts/engineering/check-voxel-v3-admission.mjs`, or `tests/voxel-v3.test.js` locally.
- **Browser & Permission Safety**:
  - NEVER open the heavy main game entry `/` (`index.html`) in the local built-in browser; only open lightweight dev viewers (`preview-portal.html`, `asset-viewer.html`, `world-chronicle.html`, `3d-pilot-viewer.html`, `lighting-preview.html`, `ui-preview.html`) and Gemini Web tabs.
  - NEVER click `Allow` / `Don't allow` / `允许` / `不允许` on sandbox permission popups.
- **Key References**:
  - Single-entry workflow router & runbook: `docs/PRODUCTION_WORKFLOW.md`
  - Architecture audit & extension guide: `docs/PROJECT_ARCHITECTURE_AUDIT.md`
  - Preserved Astra thread & exact resume/compact commands: `docs/ASTRA_SESSION_REGISTRY.md`
  - Active Astra review & evolution backlog: `docs/NEXT_ASTRA_REVIEW_TODO.md`
  - Pure short-story craft & editorial gate: `docs/SHORT_STORY_CRAFT_SKILL.md`
  - Narrative corpora & Stage B quest decomposition: `docs/narrative_reference/` & `docs/SEED_QUEST_AUTHORING_SKILL.md`

## 4. Astra Autonomous Delegation Discipline (User Mandate)
- Whenever delegating design, evaluation, or implementation tasks to **GPT 6.3 Astra** (especially on preserved thread `01a277a9`), pass **ONLY the user's verbatim requirements + pure objective facts** (existing codebase state, real test/bug measurements, factual reference material, and hard concurrent-write boundaries).
- **NEVER pre-design schemas, tiers, numeric thresholds, or rigid module architectures** on Astra's behalf in outer prompts or pre-research briefs; let Astra think independently from the user's raw intent and decide its own architecture, trade-offs, and decomposition.
- **Self-Contained Decomposition & Codex-Native Subagents (`AGENTS.md` §2)**: Do NOT instruct Astra to stop and hand back an external `fleet.json` for the outer controller to spawn 10+ separate `codex exec` processes. Let Astra analyze, decompose, and dispatch its own subagents inside its Codex session in bounded waves (explicitly passing `-c 'agents.default_subagent_model="gpt-6.3-astra"' -c 'agents.default_subagent_reasoning_effort="xhigh"'` so subagents never silently fall back to `~/.codex/config.toml` defaults, and serializing heavy full-catalog Node test suites).

## 5. Gemini Web One-Shot Full-Queue Dispatch & Cloud Vision Self-Review (User Mandate, 2026-12-17)
- Full rule lives in [`AGENTS.md`](AGENTS.md) §1:
  1. **No Automated Watchdog & Direct Dispatch**: Do **NOT** schedule automated cron/timer polling on `gemini.google.com`. Hand each session **one complete, self-paced queue** saved as `.md` and give only `file://` link + `pbcopy < ...` CLI command directly without repetitive confirmation prompts.
  2. **Anti-Drift & Single Consolidated Mega-ZIP per Turn**: Cloud sessions must ONLY sculpt IDs explicitly listed in their assigned prompt and assert `set(manifest_ids) == set(assigned_wave_ids)` after each wave. At the end of a turn (or when hitting a single-turn cap), merge **all** completed waves into **ONE** consolidated ZIP and display **1 clickable download card** (avoiding Gemini dropping middle cards), with exact filename, file count, byte size, and SHA-256.
  3. **Zero-Conflict Pure-Local Modules & Lazy Contract**: Write only standalone new modules (`laXX_<short>.js` / `fam_<id>.js` + routing manifest + evidence dir), leaving `manifest.json` and all tracked files untouched (`0` tracked edits), with **zero** eager top-level `build()` calls at module import time.
  4. **Model, Anti-Downgrade & Zero-Click Popups**: Always verify/select **`Gemini Neon`** before submitting; never send work prompts on `Gemini Hydrogen`. Never click `允许` / `不允许` / `Allow` / `Don't allow` / `Stop`; on any CAPTCHA / `BOT_CHECK_DETECTED`, stop immediately without clicking, reloading, waiting out, or bypassing.
  5. **Cloud-Side Mandatory Vision (识图) Self-Review & Local Memory (No Local Visual Review)**: Unless the user explicitly requests otherwise, stop running local Playwright captures, local Hydrogen (`flash`) visual reviews, or local visual rework passes on any assets. Every cloud prompt **MUST** instruct the Gemini Web session to (a) render offline multi-angle preview PNGs of all completed outputs inside its sandbox, (b) inspect every rendered image with its **vision (识图)** capability (dedicated cross-review pass) to catch visual/orientation/doorway/stair/floating/clipping/`condyle`/wing/night-glow/motion defects, (c) fix every defect directly and re-render to verify **before** packing the single mega-ZIP (never ask whether to fix), and (d) save this permanent rule into its own session local memory. Local work stays focused on *The Seed* world engine with Astra plus fast deterministic automated intake gates only.

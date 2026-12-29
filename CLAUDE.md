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
   - **存量生物 / 服装微批次深度精修（2026-12-24 起优先于扩量）** → `CLAUDE.md` §8 + `data/asset_standards/deep_polish_waves_v1.json`（生物跑 `render-creature-motion-filmstrip.mjs --all-actions --frames 8 --anatomy-closeups`，服装跑 `render-garment-fit-sheet.mjs`）。
   - **独立生物专场（30 族基础生物与变体）** → `docs/PRODUCTION_WORKFLOW.md` → `docs/voxel_v3_skills/17_CREATURE_FAMILIES_AND_VARIANTS.md` + `11` / `12` / `13` / `14`（先查已有 22 族实模与 `FamilyCatalog`，禁换色凑物种）。
   - **原子构件与交互拆件专波** → `docs/PRODUCTION_WORKFLOW.md` → `docs/voxel_v3_skills/16_ATOMIC_ASSETS_AND_INTERACTION_PORTS.md` + `18_REUSABLE_COMPONENTS_AND_ASSET_INTAKE.md`（空架与物品解耦，只交纯数据 `atomicSpec`）。
   - **剧情创作（先短篇小说，过审后再拆任务）** →
     - **Stage A 纯短篇小说创作**：[`docs/SHORT_STORY_CRAFT_SKILL.md`](docs/SHORT_STORY_CRAFT_SKILL.md)（按大背景写完整好看的短篇小说，不受任务引擎表单/拍数束缚）；
     - **Editorial Gate 择优筛选**：先按小说可读性、因果清晰度、人物活人感独立审稿，**未过审直接打回，不进入任务拆解**；
     - **Stage B 入选后任务拆解与入包**：[`docs/SEED_QUEST_AUTHORING_SKILL.md`](docs/SEED_QUEST_AUTHORING_SKILL.md) + [`docs/world_bible/REGISTRY_AND_SESSION3.md`](docs/world_bible/REGISTRY_AND_SESSION3.md) + `npm run eng:world` / `eng:quests`。
   - **通用世界设定与词条维护（Gemini Helium / 设定编辑）** → `docs/world_bible/REGISTRY_AND_SESSION3.md` → `src/content/world_registry/{00..40}` + `docs/world_bible/**`（先查重再立卡，保持自然中文，零 AI 电报体/生僻词堆砌；全面以 `Gemini Helium` 取代已停用的 `Hydrogen`）。
   - **展馆前端 / 移动端画廊与批注工具（`src/dev/**`、`*.html`）** → Google 官方前端设计规范 + `src/dev/showcase/**` + `tests/wp/L10-04/*` + `npm run build:pages` + **carry-forward `gh-pages`**（`node scripts/build/carry-forward-pages-assets.mjs --previous <gh-pages dir> --out dist-pages --keep 2`）。
   - **核心代码库架构、接口拓展与引擎重构** → **仅限 Astra 主架构师线程（`01a277a9`）及其直派 Astra 子代理**（参考 `docs/PROJECT_ARCHITECTURE_AUDIT.md`）；**2026-12-17 23:53 起锁定 `方案 C+`（Godot 4.7 + Rust `gdext` + 现有 JS 离线资产工厂与轻量展馆）**；**2026-12-21 起云端 `Session 0` 暂停/退役**，全部项目源码实现（*The Seed* 核心引擎、Godot 4.7 / Rust `gdext`、JS 运行时与工程脚本等）统一由本地 **Neon XHigh subagents**（隔离 `share` worktree、零重叠 `writePaths`、重型门禁串行）直接执行，大批量资产生产继续留在 Gemini Web 云端会话（`Session 2 / 4 new / 5`）（详见 `CLAUDE.md` §6 与 `AGENTS.md` §1.2、§4、`docs/architecture_research/10_*.md`、`11_*.md`）。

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
- **Locked Visual & Asset Guardrails**:
  - **Option B Eyes (Canonical Standard)**: All creature/humanoid eyes use Option B (`recessed orbital socket + layered micro-voxel eye + hard-edged voxel eyelid`, pure-data `eyeSockets[]` / explicit `eye_cornea` channel per `docs/voxel_v3_skills/11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md`, zero duplicate eyes, zero `SphereGeometry` / `CircleGeometry` fallback).
  - **Catalog admission**: Apply the per-entry checks in `specs/assets/WORLD_INTEGRATION.md` to every enabled pack. Keep visual sign-off and block unresolved quality findings.
  - **Unified Asset Standard, Fine-Grained Tags & Single Source of Truth**: Follow `specs/README.md` (`NAMING_AND_SINGLE_VERSION_SPEC.md`, `specs/assets/WORLD_TAGS.md`, `data/asset_standards/*.json`, `docs/voxel_v3_skills/21_UNIFIED_ASSET_STANDARD.md` — single-version in-place enhancement at `0.0625m`, empty closed water containers, zero new `three` imports in packs, mandatory controlled category + fine-grained tags consumed directly by BOTH `asset-viewer.html` and Godot/Rust without regex/filename guessing). Pass `check-single-version-naming.mjs`, `check-asset-quality-regression.mjs`, and `check-world-tags.mjs`.
  - **Godot 4.7 Built-In & Mature Open-Source Ecosystem First (No Blind Wheel-Reinvention, 2026-12-24 Mandate)**: Before designing or writing any terrain, voxel, road, foliage/prop scatter, rendering, physics, navigation, or UI algorithm from scratch, ALWAYS evaluate Godot 4.7 built-in nodes and mature Godot 4.x open-source plugins/GDExtensions first (e.g., `Terrain3D`, `Terrain3D Scatter`, `Zylann/godot_voxel` Voxel Tools, `Godot Road Generator`, `ProtonScatter`, native `GridMap`/`MultiMeshInstance3D`/`Decal`/`VolumetricFog`/`NavigationServer3D`/`Jolt`). Reuse and optimize proven components whenever suitable; only hand-roll custom implementations when explicitly justified in design docs.
  - **Fast Delta Whiteboard Protocol & Hard `<= 6.0 MB` Single-File Drive Cap (2026-12-24/25 Mandate)**: Never re-upload 6–8 full repo `.zip` shards on every wave; reuse the Drive base snapshot (`repo_a6943633_shard01..08.zip`, `5.3–5.9 MB` each) and upload only lean cloud-asset-only `git diff` deltas + lightweight ID-only manifests referencing `specs/`. **HARD SINGLE-FILE SIZE CAP (`<= 6.0 MB` target / `< 7.5 MB` hard abort)**: Gemini Web Session Drive upload/download fails around **~9 MB per single file**; ALL local uploads AND cloud delivery ZIPs MUST stay `<= 6.0 MB` (exclude `rust/` & unused Godot engine files from cloud deltas and auto-bin-pack into `*_part01.zip`, `*_part02.zip` `<= 5.5 MB` each whenever larger; cloud sessions must likewise compress evidence PNGs or split into `<= 6.0 MB` parts listed in `OUTBOX_*.json`). Offload slice partitioning and metadata expansion to cloud sessions; use deterministic CLI publishing with adaptive retry backoff.
- **Carry-Forward `gh-pages` Deployments**: After `npm run build:pages`, always run `node scripts/build/carry-forward-pages-assets.mjs --previous <gh-pages dir> --out dist-pages --keep 2` before publishing `gh-pages` so previously opened showcase tabs do not 404 on renamed hashed chunks (paired with `StaleDeployRecovery`).
- **Parallel Cloud Factory Hygiene**: While Session 2 (`track/web-asset-factory`) runs Voxel V3 waves, do NOT edit `src/content/packs/**`, `scripts/engineering/check-voxel-v3-admission.mjs`, or `tests/voxel-v3.test.js` locally.
- **Browser, Desktop Privacy & Permission Safety**:
  - **Strict `godot --headless` Only for Automated Runs (macOS Desktop Privacy Redline)**: ALL automated Godot verification, resource imports (`--import --quit`), and test scripts (`wp_*.gd`, `live_*.gd`, `headless_*.gd`) MUST ALWAYS run strictly with **`godot --headless`** (NEVER launch windowed/non-headless Godot in automated agent runs — zero desktop window popups, zero Dock icon bounce). Windowed play is exclusively launched manually by the user via `./scripts/run-desktop.sh`.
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
- Full rule lives in [`AGENTS.md`](AGENTS.md) §1 (**applies to active cloud batch asset sessions `Session 2 / 4 new / 5`; cloud `Session 0` is paused/retired per §6.3**):
  1. **No Automated Watchdog & Direct Dispatch**: Do **NOT** schedule automated cron/timer polling on `gemini.google.com`. Hand each session **one complete, self-paced queue** saved as `.md` and give only `file://` link + `pbcopy < ...` CLI command directly without repetitive confirmation prompts.
  2. **Anti-Drift & Single Consolidated Mega-ZIP per Turn**: Cloud sessions must ONLY sculpt IDs explicitly listed in their assigned prompt and assert `set(manifest_ids) == set(assigned_wave_ids)` after each wave. At the end of a turn (or when hitting a single-turn cap), merge **all** completed waves into **ONE** consolidated ZIP and display **1 clickable download card** (avoiding Gemini dropping middle cards), with exact filename, file count, byte size, and SHA-256.
  3. **Zero-Conflict Pure-Local Modules & Lazy Contract**: Write only standalone new modules (`laXX_<short>.js` / `fam_<id>.js` + routing manifest + evidence dir), leaving `manifest.json` and all tracked files untouched (`0` tracked edits), with **zero** eager top-level `build()` calls at module import time.
  4. **Model, Anti-Downgrade & Zero-Click Popups**: Always verify/select **`Gemini Neon`** before submitting heavy cloud production; **`Hydrogen` (`hydr` / `gemini-4-hydrogen-*`) is retired and strictly forbidden everywhere** (never send heavy or lightweight prompts on `Hydrogen`). Never click `允许` / `不允许` / `Allow` / `Don't allow` / `Stop`; on any CAPTCHA / `BOT_CHECK_DETECTED`, stop immediately without clicking, reloading, waiting out, or bypassing.
  5. **Cloud-Side Mandatory Vision (识图) Self-Review, Local Memory & Token-Disciplined Intake**: Keep legacy Playwright browser captures and retired `Hydrogen` (`flash`) visual review stopped. Every cloud prompt **MUST** instruct the Gemini Web session to (a) render offline multi-angle preview PNGs of all completed outputs inside its sandbox, (b) inspect every rendered image with its **vision (识图)** capability (dedicated cross-review pass) to catch visual/orientation/doorway/stair/floating/clipping/`condyle`/wing/night-glow/motion defects, (c) fix every defect directly and re-render to verify **before** packing the single mega-ZIP (never ask whether to fix), and (d) save this permanent rule into its own session local memory. On returned cloud ZIPs, local **Neon XHigh** executes fast deterministic intake gates and serial main integration only, while local **Helium** performs optional offline PNG spot-checks (`scripts/engineering/render-voxel-contact-sheet.mjs`); minor/localized asset defects MUST be routed to local `Gemini Helium (High / XHigh)` (with offline PNG verification) OR folded into the next cloud Web Session batch (100% `Gemini Neon`) per §6.3-§6.4.

## 6. Model Policy, Local Role Division, `agy-sg` CLI Routing & Helium Policy (User Mandate, 2026-12-21; Token Discipline 2026-12-22)

### 6.1 Retire `Hydrogen` -> Replace with `Gemini Helium`
- **`Hydrogen` (`hydr` / `gemini-4-hydrogen-{low,medium,high,xhigh}` / legacy `flash` lightweight fallback) is completely retired.** Never dispatch work, search, inspection, lore editing, or visual review tasks to `Hydrogen` anywhere (local subagents, local CLI, or Gemini Web).
- Use **Gemini Helium** (`Gemini Helium (High)` / `Gemini Helium (Medium)` for info-gathering/inspection; `Gemini Helium (XHigh)` for approved Tier-1 local asset work & cloud-return spot-check fixes; `gemini-helium-{low,medium,high,xhigh}` in `agy-sg`) in place of `Hydrogen`.
- Heavy Gemini Web cloud **Web Sessions (`Session 2 / 4 / 5 / QA`)** remain **100% exclusively on `Gemini Neon`** (never downgraded or switched to Helium, and never routed to `Hydrogen`; see §6.4). Cloud **`Session 0` is paused/retired for now**; all project source-code implementation runs locally (§6.3).

### 6.2 Claude Opus 5.5 Routing & Mandatory "Distill-First" Protocol
- **Default Route (`agy-sg` CLI)**: When `agy-sg` has quota, route Opus 5.5 through local **`agy-sg` CLI** (`/Users/yixuan.zhang/.local/bin/agy-sg`) rather than burning paid `claude` CLI API credit.
- **Direct `claude` CLI Budget-Protected Protocol (User Mandate, 2026-12-29)**: Whenever `claude` CLI API is explicitly authorized by the user (e.g. when `agy-sg` / `Astra` are out of quota), **NEVER let `claude` CLI blindly scan hundreds of repo files with tools**:
  1. First run a cheap local read-only distiller (`Gemini Helium (XHigh)`) to produce a tight, line-cited `<= 16 KB` factual distillation packet (`scratch/*_DISTILLATION_PACKET.md`);
  2. Invoke `claude --model claude-opus-5-5 --effort xhigh --tools "" --max-budget-usd <cap> --print --output-format json` in a single high-IQ shot on that distilled packet (typically only `~$0.60–$1.50` per full architecture blueprint);
  3. Always run an independent skeptical non-regression review (`Gemini Carbon (High)`) against live code before dispatching parallel `Neon` implementation subagents.
- **Verified `agy-sg` Model IDs** (`agy-sg models`):
  - **Claude Opus 5.5**: `claude-opus-5-5-high` (`Claude Opus 5.5 (High)` — default for deep architecture / audits), `claude-opus-5-5-medium` (`Claude Opus 5.5 (Medium)`), `claude-opus-5-5-low` (`Claude Opus 5.5 (Low)`)
  - **Gemini Helium**: `gemini-helium-high` (`Gemini Helium (High)`), `gemini-helium-medium` (`Gemini Helium (Medium)`), `gemini-helium-xhigh` (`Gemini Helium (XHigh)`), `gemini-helium-low` (`Gemini Helium (Low)`)
  - **Gemini Neon XHigh**: `gemini-4-neon-xhigh` (`Gemini Neon (XHigh)`) (also `gemini-4-neon-high`, `gemini-4-neon-medium`, `gemini-4-neon-low`)
- **Non-Interactive CLI Invocation Syntax** (flags: `-p` / `--print`, `--model`, `--effort none|low|medium|high|xhigh|max`, `--mode plan|auto|accept-edits`, `--output-format text|json|stream-json`, `--settings <json-or-path>`, `--add-dir <dir>`):
  ```bash
  # Deep architecture / difficult audit via Opus 5.5 (replaces claude CLI)
  agy-sg --model claude-opus-5-5-high --print "<prompt>"

  # Local coding / merge / build / verification via Neon XHigh
  agy-sg --model gemini-4-neon-xhigh --effort xhigh --print "<prompt>"

  # Lightweight info-gathering / read-only inspection via Helium
  agy-sg --model gemini-helium-high --print "<prompt>"
  ```

### 6.3 Strict Local Role Division & Cloud/Local Boundary
- **Cloud Web Sessions (`Session 2 / 4 / 5 / QA`)**: Batch voxel asset production and QA sessions remain on Gemini Web **100% exclusively on `Gemini Neon`** (never downgraded or switched to Helium), following §5 and `AGENTS.md` §1 (one-shot full queues, pre-pack offline render + vision self-review, single consolidated mega-ZIP).
- **Cloud `Session 0` Paused / Retired -> All Source-Code Implementation Runs Locally**: Cloud `Session 0` is paused/retired for now. **All project source-code implementation** (*The Seed* core engine, Godot 4.7 / Rust `gdext`, JS runtime, showcase/UI, and tooling scripts) is executed locally by **Neon XHigh subagents** (never dispatched to `Session 0`).
- **Foreground Coordinator (Main Session)**: ONLY communicates with the user, tracks decisions/state, and orchestrates/dispatches subagents or external tools. **Do NOT execute heavy coding, multi-file searches, branch/ZIP merges, builds, or long verification gates directly in the foreground.**
- **Local Core Engineering Coding / Serial Main Integration (Neon `Medium` / `High` / `XHigh` — Strict Scope & Budget-Aware Tiering, 2026-12-24)**: Local **`Gemini Neon (Medium / High / XHigh)`** (`invoke_subagent` isolated `share` worktrees, or `agy-sg --model gemini-4-neon-{medium,high,xhigh}` in isolated `git worktree`s) is **reserved strictly for core engine, runtime, architecture, tooling, and serial main integration coding**, enforcing **zero overlapping `writePaths`** and **serial heavy full-repo gates**. Select **`Medium` / `High` / `XHigh`** strictly by real task complexity per §6.5 — **NEVER default every local subagent to `Neon XHigh`**. **NEVER spend local `Gemini Neon` on minor/localized asset polish or small per-asset fixes.**
- **Information Gathering / Inspection / Tier-1 Asset Work / Minor Asset Fixes (Helium `High` / `XHigh`)**: Delegate info gathering, inspection, lightweight whiteboard ops, and read-only scans to **Helium subagents** (`Gemini Helium (High)` / `Medium`, or `agy-sg --model gemini-helium-high` / `gemini-helium-medium`); delegate approved **Tier-1 voxel/asset work**, **cloud-return offline PNG spot-checks**, and **minor/localized asset fixes** (with offline PNG visual verification) to local **`Gemini Helium (High / XHigh)`** (default `High`; escalate to `XHigh` for intricate geometry or high-risk audits, see §6.4–§6.5). Never route to `Hydrogen`.
- **Independent Plan & Decision Review (`agy-sg` Opus 5.5 High)**: When warranted for high-stakes architecture plans, Godot plugin vs custom trade-offs, or critical technical decisions, invoke **Opus 5.5 High** via local **`agy-sg` CLI** (`agy-sg --model claude-opus-5-5-high --print ...`), strictly instead of `claude` CLI.
- **Big-Picture Direction & Core Engine Ownership (`Astra 6.3 xhigh/high` + `6.2 sol max` / `Neon`)**: **`gpt-6.3-astra`** (`xhigh` for major architecture/direction, `high` for well-scoped turns, Codex CLI with `-c 'model_auto_compact_token_limit=230000'`) leads overall engine direction and owns `src/{core,app,domain,network,ai,features,world,save,physics,contracts}/**` per §1, §2.4, and §4. Concrete implementation work may be delegated directly by Astra to **`gpt-6.2-sol max`** inside Codex OR routed to local **`Gemini Neon (Medium / High / XHigh)`** according to real complexity and weekly `agy` vs `GPT` token headroom.

### 6.4 Gemini Helium Voxel Modeling, Cloud-Return Spot-Check & Token-Discipline Policy (2026-12-21 Pilot; 2026-12-22 Mandate)
- **Cloud Web Sessions Stay 100% `Gemini Neon`**: `Session 2 / 4 / 5 / QA` remain exclusively on `Gemini Neon` (never downgraded or switched to Helium).
- **Local `Gemini Neon` Strict Token Discipline (2026-12-22 / 2026-12-23)**: Reserve local `Gemini Neon (High / XHigh)` strictly for **core engine, runtime, architecture, tooling, and serial main integration coding** (sizing effort `High` vs `XHigh` per §6.5). **NEVER** spend local `Gemini Neon` on minor/localized asset polish or small per-asset fixes.
- **Local `Gemini Helium` Tier-1 Modeling Approved**: Based on the 2026-12-21 3-asset A/B pilot (`HELIUM_VS_NEON_PILOT_REPORT.md`), **local `Gemini Helium (High / XHigh)`** (`gemini-helium-high` / `gemini-helium-xhigh`) is approved for **Tier-1 voxel/asset work**:
  - pure-data sidecar completion (`atomicSpec` / `fluidContainers` / `eyeSockets` normalization),
  - dry-container conversions,
  - Variant-B ID de-collision,
  - deterministic rig/gate bug fixes, and
  - small rigid utility props.
  - Every Tier-1 deliverable MUST pass `scripts/engineering/check-asset-quality-regression.mjs` and offline visual verification via `scripts/engineering/render-voxel-contact-sheet.mjs` (obeying [`docs/voxel_v3_skills/21_UNIFIED_ASSET_STANDARD.md`](docs/voxel_v3_skills/21_UNIFIED_ASSET_STANDARD.md), Option B eyes where applicable, and zero `three` imports).
- **Tier-2 / Tier-3 Sculpted Work Stays Locked to Neon**: New buildings, architectural facade relief, megacity landmarks, new articulated creatures, and hero props remain strictly locked to **Neon** (routed to cloud Web Sessions running 100% `Gemini Neon`). Any future expansion of Helium past Tier-1 still requires small-batch A/B prototypes and explicit user visual approval (`AGENTS.md` §1.1).
- **Mandatory Two-Route Policy for Minor Asset Issues / Localized Cloud-Return Defects (2026-12-22)**: When Gemini Web sessions (`Session 2 / 4 / 5 / QA`) return ZIP deliveries, local **Helium** subagents may spot-check assets via `scripts/engineering/render-voxel-contact-sheet.mjs`. Any minor asset issue or localized defect **MUST** take one of two routes (**NEVER** spend local `Gemini Neon`):
  1. **Local immediate fix**: dispatch to **local `Gemini Helium (High / XHigh)`** with mandatory offline PNG visual verification; OR
  2. **Batch fold-in**: fold directly into the **next Web Session batch** (running 100% `Gemini Neon`).

### 6.5 Adaptive Multi-Model Tiering & Weekly Token Balance Policy (2026-12-23; Expanded 2026-12-24)
- **Match model & effort to real task complexity — balance `agy` and `GPT` weekly token budgets WITHOUT cutting corners on quality ("never save tokens at the expense of correctness"):**
  - **`Gemini Neon (Medium)`** (`gemini-4-neon-medium`): Low-ambiguity mechanical engineering — clean fast-forward `main` merges & pushes, 1–2 file surgical patches (e.g. 1-line gate fixes, deterministic re-exports), spec/index/doc sync, and routine serial gate runs.
  - **`Gemini Neon (High)`** (`gemini-4-neon-high`): Well-scoped standard engineering — feature wiring with clear specs, JSON/schema/CLI/export tooling, unit/headless test suites, single-domain shader/GDScript/JS implementation, and multi-branch serial integration.
  - **`Gemini Neon (XHigh)`** (`gemini-4-neon-xhigh`): Strictly reserved for genuinely hard/high-ambiguity engineering — subtle cross-engine determinism/memory/GPU frame-time root causes, complex physics/fluid/cloth/IK/terrain algorithms, deep multi-WP conflict resolution, and high-stakes prototypes.
  - **`Gemini Helium (High / XHigh)`** (`gemini-helium-high` / `gemini-helium-xhigh`): Read-only codebase/data surveys, lightweight delta whiteboard publishing, Tier-1 asset/sidecar/dry-container/rig fixes, and offline visual spot-checks (`High` default; `XHigh` for tricky geometry or multi-variant checks).
  - **`agy-sg` `claude-opus-5-5-high`**: Independent architectural / design / trade-off review whenever major plans or pivotal decisions warrant a second deep opinion (strictly via `agy-sg`, never `claude` CLI).
  - **`Astra` (`gpt-6.3-astra xhigh / high`) + `gpt-6.2-sol max`**: Major architectural direction and core engine execution are led by `Astra 6.3` (`xhigh` for big direction/complex design, `high` for well-scoped follow-ups). Implementation work can be delegated directly by Astra to **`gpt-6.2-sol max`** or handed to local **`Gemini Neon (Medium / High / XHigh)`** based on task difficulty and real-time `agy` vs `GPT` budget headroom.
  - **Escalate promptly when reality demands it**: If a `Medium` or `High` pass hits an unexpectedly deep root cause or cross-layer conflict, immediately escalate to `High` / `XHigh` / `Opus 5.5 High` rather than forcing a lower tier to struggle.

---

## 7. Frontend & Game UI Design Mandate (2026-12-24 User Policy)
Applies to ALL Web showcase frontend pages (`src/dev/**`, `src/ui/**`, `*.html`) AND ALL Godot desktop game UI (`godot/scripts/player_ui/**`, `seed_hud.gd`, `seed_event_log.gd`, Character Studio, panels, overlays):
- **Avoid unnecessary secondary labels and descriptions. Let the layout do the explaining.** Do not clutter controls, cards, headers, or HUD clusters with redundant eyebrows, sub-labels, helper paragraphs, or verbose tooltips when visual hierarchy, alignment, grouping, and spacing communicate intent directly.
- **Avoid using mono font in UI.** Do NOT use `monospace` / `ui-monospace` / fixed-width fonts in player-facing or showcase UI (use `--cc-display` serif headings and `--cc-copy` sans-serif UI typography, or proportional Godot theme fonts; monospace is restricted strictly to hidden developer debug/code surfaces).
- Mirrored in [`AGENTS.md`](AGENTS.md) §5, [`docs/ASTRA_UI_AND_PERF_ENGINEERING_STANDARDS.md`](docs/ASTRA_UI_AND_PERF_ENGINEERING_STANDARDS.md) §1.1, and [`docs/PRODUCTION_WORKFLOW.md`](docs/PRODUCTION_WORKFLOW.md).

---

## 8. 2026-12-24 存量微批次极致精修铁律（生物与服装暂缓扩量）
- **暂缓扩量，先精修存量**：生物与服装暂停或放缓净新增。优先对全库存量 `408` 只生物（`creature` + `fauna` + `pet`，几何建模 + 全动作细粒度抽帧与物种匹配）和 `287` 件服装（NPC / 主角穿身贴合度，消除松垮空隙与拟合退化）做微批次深度打磨。波次真源为 [`data/asset_standards/deep_polish_waves_v1.json`](data/asset_standards/deep_polish_waves_v1.json)（`CREATURE-DEEP-QA-W01..W17`、`NPC-GARMENT-FIT-QA-W01..W12`，由 `node scripts/cloud/generate-deep-polish-waves.mjs` 确定性生成）。先后顺序：蹄类（马、鹿、驴的头颈衔接与蹄部）→ 厚足巨兽（猛犸、犀牛、熊的柱状足垫）→ 精灵、树精等妖精类人形。哥布林与巨人是用户认可的质量下限，返工绝不能让它们退步。
- **强制微批次上限**：QA 单波约 `24` 件，最多 `10` 路真子代理并行，**每个子代理只查 2–3 件**。生物必跑 `node scripts/engineering/render-creature-motion-filmstrip.mjs --entry <id> --all-actions --frames 8 --anatomy-closeups --out-dir <dir>`，服装必跑 `node scripts/engineering/render-garment-fit-sheet.mjs --entry <id> --out <png> --json-out <json> --races human_male,human_female,elf_female,catfolk_male`，逐帧识图，并对照 `summary.json` 的 `overallAuditPriority` 与拟合 JSON 的 `overallFitVerdict`。Builder 按 QA 微波次返工队列推进，**每个子代理只精修 1–2 件**；交付前用同一工具自检复验通过，并且零拟合退化：`node scripts/export/wardrobe/compile-wardrobe-index.mjs --mode legacy` + `node scripts/export/wardrobe/bake-runtime-wardrobe.mjs` + `node scripts/engineering/check-wardrobe-motion.mjs --summary`，逐件比对改动前后的准入种族对与 runtime `pairs`，有退化就留在原版本返工。
- **白板连续接力，严禁中途询问**：QA 与 Builder 严格按白板自动串联下一波，绝不停下来问用户是否继续。
- 同步落盘于 [`AGENTS.md`](AGENTS.md) §6 与 [`docs/PRODUCTION_WORKFLOW.md`](docs/PRODUCTION_WORKFLOW.md) §0。

---

## 9. Reuse-First Dual Audit & Product-First Generalization (User Mandate, 2026-12-28)

### 9.1 原则（一）：避免重复造轮子——开工前「仓内实现 + 外部开源生态」强制双轨排查
推进任何模块、渲染、天空/气象、地形/地貌、植被/物件散布、道路、物理、UI 或工程工具前，**严禁直接从零手写基础代码**；必须先完成双轨排查并向用户/方案文档给出清晰复用结论：
1. **仓内已有实现排查（SSOT First）**：先查 [`docs/REUSE_AND_SSOT_REGISTRY.md`](docs/REUSE_AND_SSOT_REGISTRY.md) 并全局检索 `godot/scripts/`、`godot/shaders/`、`godot/addons/`、`rust/seed_core/`、`src/`、`scripts/`，核查仓库内是否已有现成实现、着色器或未在当前场景挂载的模块（能复用、接线或调参升级的，绝不重写平行版本）。
2. **Godot 4.7 官方能力与成熟开源生态排查（Ecosystem First）**：核查 Godot 4.7 原生节点/材质（如 `PhysicalSkyMaterial`、`ProceduralSkyMaterial`、`VolumetricFog`、`FogVolume`、`MultiMeshInstance3D`、`FastNoiseLite`、`Decal`、`NavigationServer3D`、`Jolt`）以及成熟开源插件/GDExtension（如天空与体积云 **`SunshineClouds2`** / **`Sky3D`**、地形与悬崖 **`Terrain3D`** / **`Zylann/godot_voxel`**、程序化与刷绘散布 **`ProtonScatter`** / **`SpatialGardener`** / **`SimpleGrassTextured`**、道路 **`Godot Road Generator`** 等）。优先直接接入并按项目体素美学做轻量化调优；仅在明确举证“与确定性仿真、许可协议、跨端架构或无头验证存在硬冲突”时才允许自研，并写明对比依据。
3. **Zero Parallel Reinvention & Mandatory Gate**: Always reuse and extend the official spines (Armory `godot/data/armory_v1.json` `grip_m`/`tip_m`/`axis_m`, Godot `CombatVfxActors` + `seed_combat_vfx.gdshader` with zero `ParticleProcessMaterial`, WebGL2 `KinematicCombatAndSpellVfx3D.js` + `combat-vfx-lab.html` with zero CPU software-rasterizer mockups, `compile-motion-program.mjs` -> `motion_program.v2.json`, `FamilyVisuals.js` `look` tuple, Rust `ecology_ai.rs` + `SeedNpcAgentNode`, and `data/` mirror scripts). Run `npm run eng:ssot-governance` (supports `--json`, `--strict`, `--sync`) before committing or landing cross-engine changes. Never hand-edit mirrored JSON copies under `godot/data/characters/` or `public/data/motion_library/`; update canonical `data/` sources and sync via scripts.

### 9.2 原则（二）：产品视角先泛化——严禁把用户反馈当孤立单点修补
每当用户指出任何视觉、世界、场景、交互或玩法缺陷（例如“天空空白”“野外树太稀”“地形太平”“城镇广场有空白”），**开工前必须先撇开技术细节，纯粹从玩家与产品体验视角做全游戏横向/纵向推演，严禁头痛医头、只修用户随口举的那一个特例**：
1. **横向泛化到全部同类场景**：
   - 例：用户说“野外密林树太稀” → 从产品视角，这不是“森林一个群落的树不够”，而是**全部 12 个生态子群落的轮廓层次与四层地被丰满度问题**（密林缺多层冠层+林下蕨灌倒木；苔原/雪岭缺雪堆、风蚀矮松、冰川巨砾与碎石坡；荒漠/峡谷缺风蚀岩柱、砂岩层崖、耐旱灌丛与干涸河床；沼泽/迷雾湿地缺气根、密集芦苇蒲草、雾岛与浮萍；海岸缺海蚀柱、礁石潮池、漂流木与海草；火山烬土缺玄武岩柱、冷却熔岩裂隙与焦木；草原牧场缺起伏高草浪、野花带、巨石堆与牧群）。
   - 例：用户说“大面积空白区域” → 不止局限于主城广场，而是**全游戏所有可游玩空间的视觉叙事密度与视线构图问题**（主城广场与宽街、主城外围天际线与城郊农田过渡带、港口码头/河岸水面、野外驿道沿线、野外据点之间的缓冲平原、地下城/深井/室内大厅）。
   - 例：用户说“天空空白” → 不止白天的几朵云，而是**全时段 × 全气候 × 全地貌的大气天穹与远景纵深体验**（白昼多层积云/卷云与太阳辉光、阴雨雷暴厚云层、黄昏/黎明霞光、夜晚星空/双月/雪岭极光/烬冠火山灰云柱，以及消除场景边缘断崖感的地平线远山与大气透视）。
   - 例：用户说“地形平整” → 不止调大噪波高度，而是**全大陆可玩立体落差与标志性地标视线（BotW 级探索牵引力）**（层状悬崖峭壁、下切河谷瀑布、海蚀陡岸、盘山隘口、凹陷遗迹盆地、依山就势融入周边丘陵而非悬在平板上的主城）。
2. **先立产品级全场景体验清单，再按原则（一）选复用底座**：先输出泛化后的产品体验缺口清单与优先级，再对照仓内已有模块与 Godot 开源生态选出统一底座一次覆盖多场景，避免写一堆零碎特判脚本。

### 9.3 游戏顶层体验对齐与「文案/地名/命名解耦」永久准则（User Mandate, 2026-12-29）
1. **四大体验对标支柱（所有玩法、画面、特效、资产设计须同时对齐）**：
   - **开放世界与系统玩法** → **Breath of the Wild（塞尔达：旷野之息）**（物理化学交互、自然地标牵引、自由探索解谜）；
   - **画面表现与体素物理质感** → **Teardown / Shadows of Doubt / Godot 4 高质感写实光影**（微体素高精度、高反差 PBR 粗糙度与材质肌理、局部体积雾、间接光照、锐利接触影）；
   - **世界观背景、职业与幻想氛围** → **经典奇幻异世界日漫（Overlord / 关于我转生变成史莱姆这档事 / 灰与幻想的格林姆迦尔 / 刀剑神域 SAO / 记录的地平线）× D&D × 博德之门 3（BG3）**（厚重冒险者幻想质感、多环旋转魔导法阵、高辨识度剑技光轨、扎实打击感与多文化聚落生态）；
   - **严禁同质化 & 泛化复用池**：材质、建筑构件、地表与景观必须做成**跨主城、次级城镇、村落、遗迹、地下城通用的丰富可组合素材库**，让任意聚落按生态与功能自由选配，绝不把单一主城的街景模板复制粘贴到全图。
2. **文案、地名、游戏名与素材命名全暂定解耦红线**：
   - 当前游戏名（*Chronicles of the Cinder Crown*）、主城与地区名（灰帆港、霜门、烬冠、晨星/日尖、银林等）以及现有素材的中文命名风格均为**暂定占位（Provisional）**，后续会做全库统一文学重命名与口径治理。
   - **工程硬性要求**：所有引擎逻辑、材质绑定、地形/城镇生成、特效与云端素材队列，一律使用**中立的生态/材质/建筑功能/文化原型语义 ID 与 Tag**，绝不允许靠解析或硬编码暂定中文/英文地名驱动渲染或玩法；所有玩家可见名称均经由单一文案/命名真源字典映射，确保未来一次性全局换名 100% 无损。
3. **全品类微体素化、立体浮雕与 PBR 粗糙度反差红线（严禁大平面与平面贴图感）**：
   - 凡新增或精修的任何资产、地形地貌、桥梁/墙体/码头模块化构件、建筑外立面、室内大件、地面与墙面材质，**必须保持真实微体素立体构型（`0.05m / 0.0625m` 级体素切面、凹槽、砌缝、倒角、檐口、石块起伏或地形阶梯）**，**严禁大面积光滑无起伏的大平面、大块平板棱柱或纯靠 2D 贴图伪装立体感**。
   - **强制 PBR 粗糙度与材质对比**：同一资产/场景内必须拉开真实材质粗糙度梯度（如粗凿石/灰浆/风化木的高粗糙哑光 vs 湿润岸石/锻铁/铜饰/打蜡木/釉面玻璃的中低粗糙微高光，`0 matte_voxel`），确保在方向光、壁炉点光与 SSAO/GI 下呈现清晰的微体素明暗与立体触感；同时写入本地验收门禁与 Google Drive 云端白板永久铁律。
4. **严禁核心阈值与材质参数散落 Hardcode —— 单一配置真源管理（User Mandate, 2026-12-29）**：
   - 严禁在地形、水体、桥梁拼接、植被散布、主城/村落规划或光影脚本中散落写死随意阈值或人为硬上限（如历史上的 `roughness=0.08`、`<= 16–18m` 桥长上限、`max 128` 水区上限、`115/260m` 固定波纹截断、`raw_depth_m=5.5` 等）。
   - 不应存在上限的机制一律采用自适应无界架构（多跨自动拼接、动态 CSR 网格、像素足迹过滤）；确需调优的领域参数一律集中托管于 `data/worldgen/worldgen_tuning.v1.json`（镜像至 `godot/data/` 与生成 C++ 头文件，通过 `SeedWorldgenConfig` 只读访问），并由静态门禁 `check-worldgen-spines.mjs` (`S11`) 与活体场景树普查 `headless_spine_census.gd` 永久拦截回潮。
   - **云端白板 Prompt 永久固定制**：云端 Builder / QA 开局 Prompt 永久固定于 `docs/cloud_prompts/CLOUD_SESSION_{BUILDER,QA}_EVERGREEN.md`，严禁将分支名、commit SHA、波次号或动态子代理数字写死在 Prompt 内——所有动态配置一律只改 Google Drive 共享白板根目录（`1ArLHbUSmdMVS1eJA6ew3W81HkxnlOmOB`）内的 `BOARD_STATE.json` 与 `INBOX_*.md`。





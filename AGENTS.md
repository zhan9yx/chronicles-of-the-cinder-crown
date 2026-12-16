# Chronicles of the Cinder Crown — Repository Agent Guidelines (`AGENTS.md`)

> 本文件与 [`CLAUDE.md`](CLAUDE.md) 及唯一总控入口 [`docs/PRODUCTION_WORKFLOW.md`](docs/PRODUCTION_WORKFLOW.md) 共同构成仓库级永久 Agent 行为规范。所有本地/云端 subagent 与主控会话开工前必须遵守。

## 1. Gemini Web 云端工厂「时刻不停接力」与防 429 Watchdog 铁律（用户强制规范）

### 1.1 时刻不停接力（Non-Stop Relay）
- **出包即提醒、绝不停顿等待**：每当任意 Gemini Web 会话产出交付 ZIP，主控必须立即记录其**精确文件名、文件数、字节数与 SHA-256**并第一时间提醒用户下载；**严禁停下来等待用户下载或二次确认**，必须**立刻**向该会话续派下一波零冲突任务。
- **连续多波批量灌单 + 合并大包打包（减少手动下载次数）**：云端单波 10 栋往往仅需 ~10–15 分钟。每次发单优先一次性下发 **连续 3–5 波（30–50 栋，如 `LA21 → LA23` 或 `LA21 → LA25`）** 的不间断队列。**内部仍严格按每 10 栋分批、5 子代理并行、每席 1 栋独立验收（防质量稀释）**；但**严禁每 10 栋就吐 1 个小 ZIP**——改为**整轮完成 30 栋（或至少 3 波，若中途触发单轮子代理上限则至少累积满所有已完成波次）后合并打成 1 个大 ZIP**（如 `session2-LA21-23-30b.zip`），仅展示 **1 张可点击下载卡片**（并附完整清单、文件数、字节数与 SHA-256），同时避免 Gemini 界面连发多卡时漏渲染中间卡片；随后立即接力下一队列。
- **始终满载 15/15 并发**：Gemini Web 单会话上限 5 个子代理、全局上限 15 个子代理。有待办队列时始终保持 **3 会话 × 5 子代理 = 15/15** 持续运转（每席严限 `1` 栋建筑 / `1` 个复杂件，防质量稀释）。
- **零冲突纯本地交付**：每个波次写入全新独立模块（如 `laXX_<short>.js` / `fam_<id>.js` + `laXX_routing_manifest.json` + 证据目录），保持 `manifest.json`、`mastercraftPart*.js`、`index.js` 等所有已有 tracked 文件 **0 改动**；主控在本地收到 ZIP 后统一验签、委托接线、跑门禁、推 `main` 并部署 `gh-pages`。
- **真实入口 ID 校验**：派发前必须通过 `loadAssetCatalog()` / `manifest.json` 真实 `entry.id` 校验，绝不把 JS 文件名或子房间名（如 `mastercraftPart1`、`lower_basin`）当成资产 ID 派发。

### 1.2 目标模型与防降级
- **目标模型固定为 `Gemini · Neon`**（不再使用 Carbon，**严禁在 `Gemini · Hydrogen` 上发送任何工作指令**）。
- 每次提交 prompt 前必须显式核对/切换模式选择器为 **`Gemini · Neon`**。
- 若触发配额冷却被迫降级至 `Hydrogen`，**严禁继续在 `Hydrogen` 下发单**；改为取消高频巡检、定一次性闹钟于**重置时间 +2 分钟**恢复，切回 `Gemini · Neon` 后先对在途/刚产出组件做防降级质量抽检再继续推进。

### 1.3 零点击审批弹窗与 Case C 覆盖
- **严禁点击**任何权限/审批弹窗按钮：`允许` / `不允许` / `Allow` / `Don't allow` / `Stop`。
- 严禁在云端发单后执行 `git push` / 无关网络命令 / `kill` / `pkill` / 长多行内联 heredoc 脚本（复杂脚本一律拆为短独立 `.mjs` / `.py` 文件执行）。
- 若 `运行命令` 卡停在 `正在等待你输入` 且 `接着提问` 可编辑（未限额）：在 **`Gemini · Neon`** 下发送 **Case C 覆盖指令**，废弃并禁用该敏感命令，改用 100% 纯本地短脚本继续推进。

### 1.4 防 429 单标签 SPA 串行 Watchdog（20 分钟）
- **单标签复用**：仅复用**唯一一个**已通过校验的现有内置浏览器标签页（如 `agent-tab-2`），**严禁为每次巡检新建标签页**，**严禁并行多标签同时刷新 `gemini.google.com`**。（若该专属标签因关闭重置为 `about:blank`，须暂停并获用户确认后再执行**唯一一次** `page.goto` 重建常驻标签。）
- **纯前端 SPA 侧边栏切换**：在多个已重命名的会话（如 `2-素材总库W01-W13精修`、`4-LA01十栋大建筑精雕`、`5-独立生物族群专场`）之间切换时，**仅通过点击左侧栏会话标题完成前端路由切换**；**严禁调用 `page.reload()`、`page.goto()` 或遍历 `page.context().pages()`**。
- **20 分钟节流间隔**：定时 Watchdog 固定为 `*/20 * * * *`（每 20 分钟一次）；若 cron 抖动触发距上一次实际检查不足 5 分钟，跳过本次访问以保护频率。
- **不打断在跑回合**：只要 `stopCount > 0` 或存在 `N 个子智能体正在运行` / 左侧栏旋转加载指示器，**绝不打断**，只记录进展与已产出的新 ZIP。
- **人机校验红线**：若任一页面触发人机身份验证（如 Google reCAPTCHA / `/sorry/index`），**立即停手、绝不点击或绕过、立即取消定时 Watchdog**，并报告用户手动通过。

---

## 2. Astra 自主拆解与 Codex 原生子代理委派铁律（用户强制规范）
- **由 Astra 在 Codex 会话内自主拆分并直派子代理**：不要再让主控把 Astra 的产出拆成外部 `fleet.json` 清单后再逐个手工拉起 10+ 个 `codex exec` 进程。主控只需把**用户原话 + 客观事实**交给 Astra 主线程（`01a277a9`），由 Astra 自行分析、合理拆解任务粒度，并直接在其 Codex 会话内部通过原生 subagent 能力派发给子代理（如 `gpt-6.3-astra xhigh`）分批完成、验收与收口。
- **显式锁定子代理模型与推理档位（防静默降级）**：本机 `~/.codex/config.toml` 的全局默认 `agents.default_subagent_model` 并非 Astra（当前为 `gpt-5.6-luna` / `medium`，全局 `model` 为 `gpt-6.2-sol`）。主控拉起/续跑 Astra 主线程时，应显式传入：
  - `-m gpt-6.3-astra -c 'model_reasoning_effort="xhigh"'`
  - `-c 'model_auto_compact_token_limit=230000'`（守住 272k 双倍计费红线）
  - `-c 'agents.default_subagent_model="gpt-6.3-astra"' -c 'agents.default_subagent_reasoning_effort="xhigh"'`
  - 并在 prompt 中要求 Astra 内部若需派生子代理（无论原生 `spawn_agent` 还是子 `codex exec`），须显式指定目标模型（默认 `gpt-6.3-astra xhigh`，仅纯只读轻量排查可按需降档）并同样继承 `230000` 自动压缩上限。
- **克制并发、防本地 CPU 争抢**：不要一口气同时拉起十几个重型子代理（也不要在主控侧替 Astra 并行启动整张 16+ 工单清单）。由 Astra 自行按依赖关系与本机负载分波次推进（如每波 3–4 席并行编码），**重型全库 Node 体素测试/门禁一律串行执行**，并在所有改动合流后由主控或 Astra 统一跑一次最终门禁，避免重复跑全量测试导致十几分钟级卡顿。

---

## 3. 其他仓库级强制规范（索引自 `CLAUDE.md`）
- **GPT / Codex 272k 成本红线**：调用 `codex exec` / `codex exec resume` 一律传 `-c 'model_auto_compact_token_limit=230000'`，大里程碑后立即执行 `thread/compact/start` 原生压缩（详见 `CLAUDE.md` §1 与 `docs/ASTRA_SESSION_REGISTRY.md`）。
- **唯一入口路由与缺口反馈**：所有开工子代理先读 `docs/PRODUCTION_WORKFLOW.md` §0；缺 workflow 或缺标准端口必须显式反馈，不得硬塞（详见 `CLAUDE.md` §2）。
- **核心代码库所有权锁**：`src/{core,app,domain,network,ai,features,world,save,physics,contracts}/**` 与 `src/main.js` 仅由 **Astra（`01a277a9` 及其直派席位）** 维护，非 Astra 子代理只读不改（详见 `CLAUDE.md` §2.4）。
- **Astra 自主委派纪律**：交给 Astra 的 prompt 仅包含**用户原话 + 客观事实**，严禁替 Astra 预设 schema/阈值/硬编码架构；任务拆分与子代理派发全部由 Astra 在 Codex 内部自主完成（详见本文件 §2 与 `CLAUDE.md` §4）。
- **字符卫生与浏览器安全**：代码与 JSON 字符串禁带空格中点 `' \u00b7 '` 与 emoji；禁止在本地内置浏览器打开重型主游戏入口 `/`（仅打开轻量展馆页与 Gemini Web）。

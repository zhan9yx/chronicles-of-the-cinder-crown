# Chronicles of the Cinder Crown — Repository Agent Guidelines (`AGENTS.md`)

> 本文件与 [`CLAUDE.md`](CLAUDE.md)、唯一总控入口 [`docs/PRODUCTION_WORKFLOW.md`](docs/PRODUCTION_WORKFLOW.md) 及顶层权威规范目录 [`specs/README.md`](specs/README.md) 共同构成仓库级永久 Agent 行为规范。所有本地/云端 subagent 与主控会话开工前必须遵守。
>
> **2026-12-24 起生物与服装暂缓扩量**：存量 `408` 生物 / `287` 服装按微批次深度精修优先，规则见 §6。

## 1. Gemini Web 云端工厂「一次性全队列自推进」与前置质检铁律（用户强制规范）

### 1.1 一次性全队列自推进 + 单卡合并大包（替代 Watchdog）
- **停止使用自动 Watchdog 轮询**：因 Gemini Web 易触发 Google 人机验证且按安全规则严禁绕过/刷新/试探人机验证，**不再开启任何自动定时 Watchdog（cron / 链式定时器）去轮询 `gemini.google.com`**。
- **一次性全队列与推进节奏**：每次派发给每个 Gemini Web 会话时，**一次性给出该会话的完整待办队列（精确 `entry.id` 逐条列出）与清晰的推进节奏**，让其在单回合内按波次自动推进直至全部完成（或触达单轮上限），不依赖外部 Watchdog 反复“回复继续”。
- **严防队列串行（Anti-Drift）**：云端会话严禁自行读取 `POST_W13_DELTA_STANDARD_AUDIT.json` 或 `MASTER_PRODUCTION_BACKLOG.json` 挑 ID；**唯一合法 ID 来源是本 prompt 内逐条列出的精确清单**。每波完成后必须由本地脚本断言 `set(manifest_ids) == set(assigned_wave_ids)`，差 1 个即报错中止。
- **单轮单卡合并大包（防漏卡）**：Gemini 界面在单轮多次输出 ZIP 时只会渲染最后 1 张下载卡片。内部仍按质量优先分小波验收（哪怕一次少做一点，也不稀释质量、不反复返工），**整个回合结束（或触发单轮上限）前将本轮全部已完成波次合并打成 1 个大 ZIP**，仅展示 **1 张可点击下载卡片**（并附完整清单、文件数、字节数与 SHA-256）；由用户手动下载上传后主控验签合入。
- **交付前云端独立复查（含离线出图 + 识图）并直接修复（不中断提问）**：全队列各波统一一次性做完后，**在打最终整合包前，云端会话必须先用短脚本为本轮全部产出离线渲染多角度预览 PNG，并单独开一轮 subagents / 识图读图逐张检查**（叠加结构/语法/门禁/导出契约/反漂移），**发现问题严禁向用户提问“是否要修复”或等待确认，直接原地修复、重新出图并再次识图复验通过**，最后再统一打包成 1 个整合大包交付。
- **要求云端会话写入本地 Memory**：每次向 Gemini Web 会话派工时，prompt 必须明确要求其将“交付前离线出图 + 识图审查 + 原地修复复验后打包”的规则永久记录到该会话自身的本地 memory 中，确保后续轮次与压缩后仍自动执行。
- **长 Prompt 直接给文件链接与 CLI 复制命令**：向用户提供云端派工或长 prompt 时，**禁止在对话框中重复粘贴全文**（浪费 token），且常规素材派发无需反复确认；统一保存为 `.md` 文件并直接给出 `file://` 链接与 `pbcopy < ...` CLI 复制命令（附简明件数/波次/基线 SHA 摘要）。
- **零冲突纯本地交付**：每个波次写入全新独立模块（如 `laXX_<short>.js` / `fam_<id>.js` + `*_routing_manifest.json` + 证据目录），保持 `manifest.json`、`mastercraftPart*.js`、`index.js` 等所有已有 tracked 文件 **0 改动**；且**禁止在模块顶层同步调用 `build()`**（保持懒加载描述契约）。
- **建筑与素材防降质与单一黄金版本铁律（2026-12-17 确立；2026-12-24 全面升级为单一版本唯一制）**：严禁云端或本地会话以“新建独立粗体素平色文件”覆盖既有 `0.0625m` 精雕资产。历史**双变体共存（`styleVariants` / `variantB` / `hasDualVariant`）已永久退役**（全库 696/696 双变体合并清零，`mergeTraitsPending === []`）；所有资产概念严格实行**单一黄金版本唯一制**（0 双变体、0 `legacy_welded_fallback`），后续一律在既有唯一主版本上**原地增量调整（严禁重写）**并遵守 [`specs/NAMING_AND_SINGLE_VERSION_SPEC.md`](specs/NAMING_AND_SINGLE_VERSION_SPEC.md)、[`data/asset_standards/canonical_naming.v1.json`](data/asset_standards/canonical_naming.v1.json) 与 [`docs/voxel_v3_skills/21_UNIFIED_ASSET_STANDARD.md`](docs/voxel_v3_skills/21_UNIFIED_ASSET_STANDARD.md)。所有命名、全品类 Pass/Drop-in、世界生成配合、视觉目标与英雄穿衣规范统一索引于顶层目录 **[`specs/`](specs/README.md)**。入库门禁 `scripts/engineering/check-single-version-naming.mjs` 与 `scripts/engineering/check-asset-quality-regression.mjs` 联合硬性拦截任何新增双变体、非法版本后缀 ID、中英文显示名污染、体素变粗、顶点/颜色数暴跌与缺肌理/浮雕；展馆默认仅展示符合最新统一标准的素材（未达标项隐藏进「设置/高级」开关，且已永久移除 V1/V2 切换 UI）。
- **真实入口 ID 校验**：派发前必须通过 `loadAssetCatalog()` / `manifest.json` 真实 `entry.id` 校验，绝不把 JS 文件名或子房间名（如 `mastercraftPart1`、`lower_basin`）当成资产 ID 派发。
- **视觉与风格改动「先单件多方案出样、用户拍板再批量推进」铁律（2026-12-18 16:03 用户强制规范）**：凡涉及跨批次视觉外观、渲染风格或素材统一改造（如眼睛形态/着色、表情、材质、水体、布料、植被、建筑装饰风格，以及超出 §4.4 已批准 Tier-1 边界的 Helium 扩档），**严禁未经用户实看效果就给全库套用统一表现或直接派发云端批量改造**。必须先由本地 subagent 基于仓库真实实体素材做出 **3–4 套差异化方案**（或小批量 A/B 对比样件）并呈现清晰对比效果图/实机预览，由用户明确拍板选定方案后，再将该定版规范并入后续批量任务统一推进。其中**生物/人形眼部已锁定 Option B 为唯一规范**（凹陷眼眶 + 多层微体素眼球 + 硬边体素眼睑，纯数据 `eyeSockets[]` / 显式 `eye_cornea` 通道，零重复眼与 `SphereGeometry` 回退，见 Skill 11）。
- **存量任务整批合单、不碎拆多轮（2026-12-18 16:03 用户强制规范；2026-12-21 更新云端席位边界）**：云端资产派工不要人为切成过多小波次反复派发；将当前全部可做且未受前置视觉评审阻塞的存量资产任务一次性全量梳理、按零重叠原则直接整合分配给对应的 **3 个云端批量资产生产 Session**（`Session 2 / 4 new / 5`）连续推进（原云端源码实现席 `Session 0` 已自 2026-12-21 起暂停/退役，全部源码实现迁回本地 Neon XHigh subagents，见 §1.2 与 §4.3）。
- **全库统一准入**：按 [世界接入规范](specs/assets/WORLD_INTEGRATION.md) 逐件核查，禁止按品类、批次或旧动作清单冻结或免检。已知不合格项保留诊断记录，修复并复验前不得进入正式世界。视觉选型、物理契约和离线识图复验继续执行。

### 1.2 目标模型、防降级与云端/本地边界（`Session 0` 暂停/退役）
- **全栈彻底停用 `Hydrogen`（`hydr` / `gemini-4-hydrogen-*`），云端批量资产会话 100% 独占 `Gemini · Neon`**（不再使用 Carbon，**严禁在任何云端或本地环节向 `Hydrogen` 派发重型或轻量任务**；`Session 2 / 4 new / 5` 云端批量资产生产**100% 保持 `Gemini · Neon`，绝不切至 Helium**；本地 `Gemini Helium` 负责轻量信息收集/检视及经 2026-12-21 试点批准的 Tier-1 资产作业与回包抽检/直修，详见 §4 / `CLAUDE.md` §6）。
- **云端批量资产保留 vs. `Session 0` 暂停/退役（2026-12-21 用户强制规范，2026-12-22 补充 Token 纪律）**：
  - **批量资产生产继续留在 Gemini Web 云端会话（`Session 2 / 4 / 5 / QA`，100% `Gemini Neon`，绝不降级）**：仍按 §1.1 一次性全队列自推进、离线出图 + 识图自查直接修复、单卡合并大 ZIP 交付；收回后由本地 Neon XHigh subagent 仅做快速确定性入库门禁与主干串行接线，并可由本地 **Helium** subagents 做离线多角度抽检（`scripts/engineering/render-voxel-contact-sheet.mjs`）。**轻微/局部资产瑕疵与云端回包小缺陷严禁消耗本地 `Gemini Neon (XHigh)`**，一律二选一分流：① 派发本地 `Gemini Helium (High / XHigh)` 原地直修并离线 PNG 复验，或 ② 合并打包进下一批云端 Web Session（100% `Gemini Neon`）队列。
  - **云端 `Session 0` 现已暂停/退役**：不再向 Gemini Web `Session 0` 派发源码或核心引擎实现任务；**全部项目源码实现（*The Seed* 核心引擎、Godot 4.7 / Rust `gdext`、JS 运行时、展馆前端与工程工具脚本等）统一在本地由 Neon XHigh subagents（`Gemini Neon (XHigh)` 隔离 `share` worktree，零重叠 `writePaths`，重型全库门禁/构建串行）直接执行**；深度架构/疑难审计统一走本地 **`agy-sg --model claude-opus-5-5-high`**；信息收集/检视交本地 **Helium subagents**（详见 §4.3 与 `CLAUDE.md` §6.3）。
- 每次提交 prompt 前必须显式核对/切换模式选择器为 **`Gemini · Neon`**。
- 若触发配额冷却被迫降级至 `Hydrogen`，**严禁继续在 `Hydrogen` 下发单**；改为取消高频巡检、定一次性闹钟于**重置时间 +2 分钟**恢复，切回 `Gemini · Neon` 后先对在途/刚产出组件做防降级质量抽检再继续推进。

### 1.3 零点击审批弹窗与 Case C 覆盖
- **严禁点击**任何权限/审批弹窗按钮：`允许` / `不允许` / `Allow` / `Don't allow` / `Stop`。
- 严禁在云端发单后执行 `git push` / 无关网络命令 / `kill` / `pkill` / 长多行内联 heredoc 脚本（复杂脚本一律拆为短独立 `.mjs` / `.py` 文件执行）。
- 若 `运行命令` 卡停在 `正在等待你输入` 且 `接着提问` 可编辑（未限额）：在 **`Gemini · Neon`** 下发送 **Case C 覆盖指令**，废弃并禁用该敏感命令，改用 100% 纯本地短脚本继续推进。

### 1.4 浏览器访问红线与分工边界（2026-12-21 更新：云端识图前置 + 本地 Helium 抽检直修）
- **人机校验红线**：如因用户显式要求在内置浏览器访问 `gemini.google.com` 时触发人机身份验证（`BOT_CHECK_DETECTED` / Google reCAPTCHA / `/sorry/index`），**立即停手、绝不点击、刷新、等待试探或绕过**，立即报告用户手动处理。
- **单标签复用**：仅复用现有 agent 标签页，严禁随意新建标签页、调用 `page.reload()` 或 `page.context().pages()`。
- **不打断在跑回合**：只要 `stopCount > 0` 或存在运行中的子智能体 / 左侧栏旋转加载指示器，**绝不打断**。
- **彻底停用 `Hydrogen` 且停用重型本地 Playwright 视觉复审（云端前置识图 + 回包本地 Helium 抽检直修）**：`Hydrogen`（`hydr` / `gemini-4-hydrogen-*` / 原 `flash` 氢模型复审）已全栈彻底停用，亦不再执行重型本地 Playwright 浏览器批量截图复审；各 Gemini Web 会话在打包前仍**必须**完成离线出图 + 识图自查与原地修复并写入云端 memory。本地端分工如下：
  1. **核心世界模型与全部项目源码（*The Seed* / Godot 4.7 / Rust `gdext` / JS 运行时）**：由 Astra（单线程架构）与本地 **Neon XHigh subagents** 推进实现与验收；
  2. **确定性入库门禁（本地 Neon XHigh）+ 云端回包离线抽检与分流修复（2026-12-22 Token 纪律）**：收回云端 ZIP 后先由 Neon XHigh 执行快速自动化校验与串行主干接线（`testzip`、SHA-256、大小写/路径碰撞、`--match`、`node --check`、实建探针、`eng:contracts/packs/routes/atoms/health/copy-ip`、懒加载接线与 **carry-forward `gh-pages`** 构建部署，即 `npm run build:pages` 后执行 `node scripts/build/carry-forward-pages-assets.mjs --previous <gh-pages dir> --out dist-pages --keep 2`）；同时由本地 **Helium** subagents 通过 `scripts/engineering/render-voxel-contact-sheet.mjs` 做离线多角度 PNG 抽检。轻微/局部资产问题或小缺陷**严禁占用本地 `Gemini Neon (XHigh)`**，必须二选一：① 交本地 `Gemini Helium (High / XHigh)` 即时修复并离线 PNG 复验，或 ② 并入下一批云端 Web Session（100% `Gemini Neon`）统一处理（详见 §4.4）。

---

## 2. Astra 自主拆解与 Codex 原生子代理委派铁律（用户强制规范）
- **由 Astra 在 Codex 会话内自主拆分并直派子代理**：不要再让主控把 Astra 的产出拆成外部 `fleet.json` 清单后再逐个手工拉起 10+ 个 `codex exec` 进程。主控只需把**用户原话 + 客观事实**交给 Astra 主线程（`01a277a9`），由 Astra 自行分析、合理拆解任务粒度，并直接在其 Codex 会话内部通过原生 subagent 能力派发给子代理（如 `gpt-6.3-astra xhigh`）分批完成、验收与收口。
- **显式锁定子代理模型与推理档位（防静默降级）**：本机 `~/.codex/config.toml` 的全局默认 `agents.default_subagent_model` 并非 Astra（当前为 `gpt-5.6-luna` / `medium`，全局 `model` 为 `gpt-6.2-sol`）。主控拉起/续跑 Astra 主线程时，应显式传入：
  - `-m gpt-6.3-astra -c 'model_reasoning_effort="xhigh"'`
  - `-c 'model_auto_compact_token_limit=230000'`（守住 272k 双倍计费红线）
  - `-c 'agents.default_subagent_model="gpt-6.3-astra"' -c 'agents.default_subagent_reasoning_effort="xhigh"'`
  - 并在 prompt 中要求 Astra 内部若需派生子代理（无论原生 `spawn_agent` 还是子 `codex exec`），须显式指定目标模型（默认 `gpt-6.3-astra xhigh`，仅纯只读轻量排查可按需降档）并同样继承 `230000` 自动压缩上限。
- **本地并行加速 + 重型门禁串行**：**本地不限制 4 个并发写席上限**（2026-12-17 14:53 用户明确要求：优先快速推进世界底层与核心玩法引擎，取消 `<= 4` 并发上限）。可按任务依赖关系与零重叠 `writePaths` 同时拉起更多 `share` 隔离写席（如整波 `4–8+` 席并行编码），但**重型全库 Node 体素测试/全量构建/全库门禁仍一律串行执行**，并在所有改动合流后由主控或 Astra 统一跑一次最终门禁，避免重复跑全量测试导致十几分钟级卡顿。
- **额度保护混合模式（Astra 单线程总架构师 + Neon XHigh 主力实现）**：当 Astra Codex 额度紧张或涉及大批量分模块实现（如 Turn 18/20/21）时，**禁止在 Astra 会话内扇出大批量子代理写主力代码**。改为：Astra 主线程（`01a277a9`）保持单线程，专注架构审计、最小共用接口契约、派工表（精确 `writePaths`）、复杂核心代码与最终主入口接线/独立复审；大批量本地实现、合并、构建与验收工作包由主控调度本地 **Neon XHigh subagent**（`Gemini Neon (XHigh)` 隔离 `share` worktree，或通过 `agy-sg --model gemini-4-neon-xhigh --effort xhigh` 在独立 `git worktree` 中分波并行执行，**不限 4 席**，严守零重叠 `writePaths` 与会话级写锁，禁止放宽全局配置或跳过权限）。每波完成后，由 Neon XHigh 验收席先验写锁差集并逐包深度审查实际 diff/代码对照计划契约与需求清单（防桩函数/单品类硬编码），全部通过并串行验收后再合入 `main` 并启动下一波；主控前台仅负责与用户沟通及调度（详见 §4）。如需 Opus 5.5 深度架构/疑难审计，统一走本地 **`agy-sg` CLI**（`agy-sg --model claude-opus-5-5-high`），**严禁消耗 `claude` CLI 额度**。
- **Astra 方案写细、不做逐行审码（2026-12-17 22:10 用户强制规范）**：为节省 Astra token 与推进时间、加快整体节奏，**不再要求 Astra 逐行 review 本地 Neon 写完的代码**。改为：Astra 在派工前把每一块的具体实现方案、接口签名、状态流转、边界条件与验收标准写得足够详细；本地 Neon 并行实现并由主控完成写锁核验与自动化门禁/测试后，仅向 Astra 提交**精简的门禁结果、导出对照与阻塞摘要**做高层把关（避免逐行扫读大文件），并在同一回合顺势输出下一批详细实现方案。
- **当前最高优先级（2026-12-17 22:10–23:31 用户强制规范）**：**优先实现世界模型（*The Seed*）核心机制**（主循环接线与开关打通、**真物理引擎驱动的 3D 流体与水体**、**整体 GPU 粒子与体积特效**、剩余包懒加载、气象/状态渲染底座、联机/NPC 实玩闭环与性能）；**建筑、大主城与素材返工降为非 P0**，不抢占主线算力。
- **真实物理引擎、流体与粒子 P0 铁律（2026-12-17 23:31 用户强制规范 — 绝不可视为已完成）**：
  - 禁止再用“纯贴图、单薄水平片、FBM 噪声幕布、平面椭圆泡沫圆片或手搓粗 CA”冒充真实物理水体。
  - **先实现真实物理交互，再做性能优化**；优先直接接入/借鉴成熟开源物理引擎与 GitHub 流体/VFX 方案（如 Three.js WebGPU/TSL + MLS-MPM/PBF/FLIP、Rapier 3D / Salva 双向刚体-流体耦合、SWE 浅水方程、GPU 软粒子与体积雾），对齐 *旷野之息* 式系统交互。
  - 必须纳入 *The Seed* 核心目标：**真 3D 体积流体与涟漪/飞溅、提桶接水/倒水/取水、水魔法、水动力（如水车叶片受流转矩）、浮力与整体粒子/体积特效（雾、涟漪、水汽、飞沫等）**。
  - **建筑与道具严禁提前预设静态水体**：喷泉、水池、水槽、水井、水桶、浴池、沟渠、水车槽等一律只造**空置、底壁闭合的容器壳 + 流体容器端口/容积元数据**，由运行时物理引擎动态填充与排空（详见 [`docs/voxel_v3_skills/21_UNIFIED_ASSET_STANDARD.md`](docs/voxel_v3_skills/21_UNIFIED_ASSET_STANDARD.md) §5.2）。
  - **展馆默认隐藏内部工程测试桩**：未经美术雕塑与识图审查的早期工程挂点/接口测试桩（如 `WearableAvatarExemplar` / `港灯巡守`）一律放入「设置 / 高级」并如实标注，不得暴露在默认「精雕样板直达」。
- **目标平台与锁定技术栈（2026-12-17 23:46–23:53 用户拍板：`方案 C+`）**：
  - **目标平台**：**纯桌面端优先（Steam：Windows / macOS / Linux）**；Web 仅保留轻量展馆（`asset-viewer.html` 等），不再要求完整游戏在浏览器/Tauri WebView 运行（Tauri Linux/Steam Deck WebKitGTK 无 WebGPU，且 Rust 与 WebView 不共享 GPU 上下文）。
  - **锁定引擎栈（`方案 C+`）与 Godot 内置/成熟开源生态优先铁律（2026-12-24 用户强制规范）**：
    - **运行时外壳**：**Godot 4.7**（Forward+ Metal/Vulkan/D3D12、默认 Jolt Physics 3D、内置 `VolumetricFog` / `GPUParticles3D`、动画/IK、UI、音频、GodotSteam、可视化宏大主城编辑）——目录 `godot/`。
    - **仿真内核**：**Rust（`godot-rust` / `gdext`）**（`rust/seed_core` 纯 Rust 零 Godot 依赖 + `rust/seed_gdext` 绑定层；零 GC、多线程、世界材质体素场、MLS-MPM/PBF 计算着色器流体调度、流固耦合/水车转矩、破坏、旷野之息式化学规则、确定性联机与黄金轨迹重放）——目录 `rust/`。
    - **Godot 生态优先、严禁盲目从零造轮子（2026-12-24 永久准则）**：凡涉及地形生成、体素地形/微体素网格、道路与交叉口、植被与物件散布、水体/大气/光照、物理/导航、UI/动画等任何引擎算法，**开工前必须先核查 Godot 4.7 原生内置组件与成熟开源 Godot 4.x 插件/GDExtension（例如 `Terrain3D`、`Terrain3D Scatter`、`Zylann/godot_voxel` [Voxel Tools GDExtension]、`Godot Road Generator`、`ProtonScatter`、以及 Godot 原生 `GridMap`/`MultiMeshInstance3D`/`Decal`/`NavigationServer3D`/`VolumetricFog`/`Jolt`）**。能直接拿来复用并做二次调优的组件优先采用；仅在明确举证“无适配成熟组件”或“与确定性/跨端架构硬冲突”时方可自研，并在设计方案中写明对比结论。
- **云端白板极速轻量化规范（2026-12-24 用户强制规范；2026-12-25 补录单文件 `<= 6 MB` 硬红线）**：
    - **Google Drive 单文件大小硬上限（`<= 6.0 MB` 目标 / `< 7.5 MB` 绝对硬封顶，严防触达 Web Session ~9 MB 上下传上限）**：Gemini Web 端 Drive 工具下载/上传单个文件存在约 **~9 MB** 硬上限（历史超限件如 `10.81 MB` / `11.95 MB` 单体 delta 会直接阻塞云端拉取）。本地上传增量包与云端回传交付 ZIP **一律强制控制在 `<= 6.0 MB`（脚本硬门禁 `< 7.5 MB` 即中断报错）**：增量 delta 剔除云端素材席用不到的 `rust/`、`godot/scripts/`、`godot/shaders/`、`godot/tests/` 与重型二进制缓存，并按压缩体积自动拆分为 `*_part01.zip`、`*_part02.zip`（每片 `<= 5.5 MB`）；云端回包如证据图偏大须降采样/JPG 压缩或自动分片为 `part01/part02`（并在 `OUTBOX_*.json` 列出全部分片及 SHA-256）。
    - **禁止每波全量重传整库 6–8 份大压缩分片**：Google Drive `whiteboard/` 保留一份基准快照分片（如 `repo_a6943633_shard01..08.zip`，每片 `5.3–5.9 MB`），后续波次一律只传自动分片（每片 `<= 5.5 MB`）的 `git diff` 增量 `delta_*_cloud_partXX.zip`（仅在大规模目录结构重构时才重建基准）。
    - **把切片分组、元数据展开与长规范阅读下放给云端 Session**：本地白板只写入极简的精确 `entry.id` 清单、1 页短任务目标与 `specs/` 相对路径引用（不再本地生成数百 KB 预切大 JSON 或重复粘贴长文规范），由云端 `session_qa` / `session_builder` 用 1 秒本地脚本直接从仓库快照与 `specs/` 中自行读取元数据并切分子代理片区。
    - **确定性单命令增量发布 + 自适应退避 + 动态 15 路并发配额**：使用单条确定性 CLI 脚本增量更新白板，废止死等 42 秒/文件的机械睡眠（正常短间隔 + 仅遇 403/429 时指数退避），将单次白板整理与发布控制在 **1–2 分钟内**；每次更新白板须按两席（`session_qa` / `session_builder`）真实任务量动态写入精确子代理配额（**两席合计固定拉满 `15` 路，单席上限 `10` 路**；单席空闲时另一席自动扩至 `10` 路），并强制置顶「反上下文压缩幻觉 + 禁本地多进程脚本冒充子代理 + Outbox 必报 `realSubagentCount > 0`」铁律，用户不再手工在会话内补写 prompt。
- **全品类与细粒度受控 Tag 唯一真源铁律（2026-12-24 用户强制规范）**：
    - 在顶层 [`specs/`](specs/README.md) 与 `data/asset_standards/` 中一次性冻结全部资产大类与细粒度受控 Tag（覆盖 `category`、`subCategory`/`role`、`scaleSemantic`、`biomes`、`cultures`、`zones`、`placement`、`showcaseGroup`），**彻底废止一切旧 Delay-5 / 动作锁 / 历史分批豁免与失败改判逻辑**；存量资产一次性全量统一补齐，所有后续新生成资产入库强制硬门禁校验（缺 Tag 或错分类直接拒收）。
    - 展馆（`asset-viewer.html`）与 Godot/Rust 世界生成严格**同源直读**该唯一元数据，禁止再用文件名正则、包名猜测或临时硬编码映射，根除展馆错配与来回折腾。
    - **离线资产工厂与轻量展馆（保留）**：现有 JS 仓库 `src/content/packs/**`（`203` 万行，99.4% 与 Three.js 无关）、`world_registry/**`、`quest_packs/**`、`narrative/**` 降级为**离线中立资产工厂**（通过 `scripts/export/` 导出 `.cvox` 原始体素 + `.glb` 预网格/骨骼 + 侧车 `.meta.json`），同时继续支撑 GitHub Pages 轻量 Three.js 展馆（同源消费 `.glb` + `.meta.json`）。
  - **纯逻辑迁移策略**：现有约 28–30 万行纯 JS 逻辑层**不一次性暴力翻译、也不在 Godot 内嵌 JS 引擎**；以现有 JS 为参考实现与测试神谕，录制 JSON 黄金轨迹（`scripts/export/record-golden-traces.mjs`），由 Rust 按玩法需要渐进重建并逐条重放通过。
  - **先做完迁移再推进新功能**：Turn 23 未启动的最后 7 项 JS/Three.js 专属接线席位（`WP-23AI/AM/AV/AW/AY/AZ/BA`）保持暂停；优先完成 Godot 4.7 迁移与 Phase 0 最小验证（导出器 + `rust/seed_core` + `godot/` 真物理流体/水车/提桶/空槽原型；原临时 `Session 0` 已自 2026-12-21 起暂停/退役，全部源码实现由本地 **Neon XHigh subagents** 在隔离 `share` worktree 执行），验收通过后再全面推进 *The Seed* 新功能。
  - **云端资产包 4 条新增跨引擎铁律**：新/改资产模块① **严禁新增 `three` 导入**（位姿用纯 `{x,y,z}`）；② 调色板/材质写入**语义材质 ID**（不仅写裸颜色）；③ 只造**空置闭合水容器壳**（见 `21_UNIFIED_ASSET_STANDARD.md` §5.2，参考 `10_opus55_physics_fluid_vfx_review.md` §4 `fluidContainer`/`fluidSource`/`hydroRotor` 提案）；④ `socket`、`atomicSpec`、`kineticParts` 一律为纯数据侧车。
- **核心架构参考**：[`docs/architecture_research/10_opus55_physics_fluid_vfx_review.md`](docs/architecture_research/10_opus55_physics_fluid_vfx_review.md)（物理/流体/粒子/服饰根因审计）与 [`docs/architecture_research/11_opus55_tech_stack_evaluation.md`](docs/architecture_research/11_opus55_tech_stack_evaluation.md)（6 大技术栈无约束评估与迁移方案）。

---

## 3. 其他仓库级强制规范（索引自 `CLAUDE.md`）
- **GPT / Codex 272k 成本红线**：调用 `codex exec` / `codex exec resume` 一律传 `-c 'model_auto_compact_token_limit=230000'`，大里程碑后立即执行 `thread/compact/start` 原生压缩（详见 `CLAUDE.md` §1 与 `docs/ASTRA_SESSION_REGISTRY.md`）。
- **唯一入口路由与缺口反馈**：所有开工子代理先读 `docs/PRODUCTION_WORKFLOW.md` §0；缺 workflow 或缺标准端口必须显式反馈，不得硬塞（详见 `CLAUDE.md` §2）。
- **核心代码库所有权锁**：`src/{core,app,domain,network,ai,features,world,save,physics,contracts}/**` 与 `src/main.js` 仅由 **Astra（`01a277a9` 及其直派席位）** 维护，非 Astra 子代理只读不改（详见 `CLAUDE.md` §2.4）。
- **Astra 自主委派纪律**：交给 Astra 的 prompt 仅包含**用户原话 + 客观事实**，严禁替 Astra 预设 schema/阈值/硬编码架构；任务拆分与子代理派发全部由 Astra 在 Codex 内部自主完成（详见本文件 §2 与 `CLAUDE.md` §4）。
- **字符卫生与浏览器安全**：代码与 JSON 字符串禁带空格中点 `' \u00b7 '` 与 emoji；禁止在本地内置浏览器打开重型主游戏入口 `/`（仅打开轻量展馆页与 Gemini Web）。
- **macOS 桌面隐私与 Godot 自动化严格无头红线（2026-12-21 用户强制规范）**：所有由 Agent 执行的 Godot 自动化验证、资源导入（`--import --quit`）与测试脚本（包括 `wp_*.gd`、`live_*.gd`、`headless_*.gd` 等）**必须 100% 强制携带 `godot --headless`**，严禁在自动化运行中拉起任何带窗口/非无头 Godot 进程（零桌面弹窗、零 Dock 图标跳动）；带窗口的桌面实机游玩仅限用户本人手动运行 `./scripts/run-desktop.sh` 启动。
- **模型政策、云端/本地分工与 `gh-pages` 延续发布**：全栈停用 `Hydrogen` 改用 `Gemini Helium`、禁耗 `claude` CLI 额度改走本地 `agy-sg` CLI（Opus 5.5）、批量资产留云端（`Session 2 / 4 new / 5`）、`Session 0` 暂停/退役且全部源码回归本地 Neon XHigh subagents、前台主控只做沟通与调度、Option B 眼部标准与 carry-forward `gh-pages` 发布详见本文件 §1.2、§4 与 [`CLAUDE.md`](CLAUDE.md) §3、§6。

---

## 4. 本地角色分工、模型政策、`agy-sg` CLI 路由与 Helium 建模分级（2026-12-21 / 2026-12-22 Token 纪律）

### 4.1 全面停用 `Hydrogen`，改用 `Gemini Helium`
- **全栈彻底停用 `Hydrogen`**（`hydr` / `gemini-4-hydrogen-{low,medium,high,xhigh}` / 原 `flash` 轻量回退）：无论是云端会话还是本地 subagent / CLI，均**严禁再向 `Hydrogen` 派发任何重型或轻量任务**。
- 原由 `Hydrogen` 承担的轻量、信息收集、只读巡检、搜索与世界设定词条维护任务，全面替换为 **`Gemini Helium`**（信息收集/检视使用 `Gemini Helium (High)` / `Medium`，批准的 Tier-1 本地建模与回包抽检直修使用 `Gemini Helium (XHigh)`；`agy-sg` CLI 使用 `gemini-helium-{low,medium,high,xhigh}`）。
- Gemini Web **批量资产生产（`Session 2 / 4 new / 5`）100% 独占固定 `Gemini · Neon`**（不切换云端批量会话至 Helium，亦绝不降级 `Hydrogen`，见 §4.4）；原云端 **`Session 0` 现已暂停/退役**，全部源码实现迁回本地（见 §1.2 与 §4.3）。

### 4.2 停用 `claude` CLI 额度，Opus 5.5 统一走本地 `agy-sg` CLI
- **严禁消耗 `claude` CLI 模型额度**（禁用 `claude -p` / `claude --model ...` 执行 Opus 5.5 审计、评审或编码）。
- 所有 **Opus 5.5** 调用统一经由本地 **`agy-sg` CLI**（`/Users/yixuan.zhang/.local/bin/agy-sg`，自动校验 SG/US 出口代理并转发 `~/.local/bin/agy`）。
- **经 `agy-sg models` 实测确认的精确模型 ID**：
  - **Opus 5.5**：`claude-opus-5-5-high`（`Claude Opus 5.5 (High)`，深度架构/疑难审计默认）、`claude-opus-5-5-medium`、`claude-opus-5-5-low`
  - **Gemini Helium**：`gemini-helium-high`（`Gemini Helium (High)`）、`gemini-helium-medium`（`Gemini Helium (Medium)`）、`gemini-helium-xhigh`（`Gemini Helium (XHigh)`）、`gemini-helium-low`（`Gemini Helium (Low)`）
  - **Gemini Neon XHigh**：`gemini-4-neon-xhigh`（`Gemini Neon (XHigh)`；另有 `gemini-4-neon-high` / `medium` / `low`）
- **非交互调用范式**（支持 `-p` / `--print`、`--model`、`--effort`、`--mode plan|auto|accept-edits`、`--output-format text|json|stream-json`、`--settings <json-or-path>`）：
  ```bash
  # Opus 5.5 深度架构/疑难审计（替代 claude CLI）
  agy-sg --model claude-opus-5-5-high --print "<prompt>"

  # Neon XHigh 本地编码/合并/构建/验收
  agy-sg --model gemini-4-neon-xhigh --effort xhigh --print "<prompt>"

  # Helium 轻量信息收集/只读检视
  agy-sg --model gemini-helium-high --print "<prompt>"
  ```

### 4.3 本地严格角色分工与云端分工边界
- **云端批量资产生产（Gemini Web `Session 2 / 4 new / 5`，100% `Gemini · Neon`）**：大批量体素资产生产继续留在 Gemini Web 云端会话且 **100% 独占 `Gemini · Neon`**（不切 Helium），按 §1.1 一次性全队列自推进、离线出图识图自查修复与单卡合并大 ZIP 交付。
- **云端 `Session 0` 暂停/退役 → 全部源码实现归本地**：原云端源码席 `Session 0` 现已暂停/退役，不再派发任何源码/引擎任务；**全部项目源码实现（*The Seed* 核心引擎、Godot 4.7 / Rust `gdext`、JS 运行时、展馆前端与工程工具脚本等）均在本地执行**。
- **前台主控会话（Foreground Coordinator）**：**仅负责与用户沟通、同步决策/状态以及编排调度 subagent / 外部工具**；严禁在前台直接执行重度编码、大范围代码检索、分支/ZIP 合并、全量构建或长耗时门禁。
- **本地核心工程编码 / 串行主干合入（Neon `Medium` / `High` / `XHigh`，按复杂度与额度自适应，2026-12-24 升级）**：本地 **`Gemini Neon (Medium / High / XHigh)`**（隔离 `share` worktree，或 `agy-sg --model gemini-4-neon-{medium,high,xhigh}` 独立 `git worktree`）**严格仅限核心引擎、运行时、架构、工具脚本与串行主干合入/构建/确定性验收编码**，严守并发席位 **零重叠 `writePaths`** 与 **重型全库门禁/构建串行**。**禁止默认全用 `Neon XHigh`**，须按 §4.5 根据任务真实复杂度在 `Medium` / `High` / `XHigh` 间择档（不为了省而省，也不无脑超配）。**严禁消耗本地 `Gemini Neon` 处理轻微/局部资产润色或单件小修**。
- **信息收集 / 检视 / Tier-1 本地资产与轻微资产修复（Helium `High` / `XHigh`）**：信息收集、状态检视、白板增量运维与简单只读任务委派给本地 **Helium subagent**（`Gemini Helium (High)` / `Medium`，或 `agy-sg --model gemini-helium-high` / `gemini-helium-medium`）；经批准的 **Tier-1 体素资产作业**、**云端回包离线多角度 PNG 抽检**以及**轻微/局部资产修复**委派给本地 **`Gemini Helium (High / XHigh)`**（常规审计与小修默认 `High`，复杂几何或高风险核查用 `XHigh`，见 §4.4–§4.5）；严禁交给 `Hydrogen`。
- **关键方案与决策独立评审（`agy-sg` Opus 5.5 High）**：在重要架构方案、Godot 生态选型与高风险决策节点，必要时通过本地 **`agy-sg` CLI**（`agy-sg --model claude-opus-5-5-high --print ...`）请 **Opus 5.5 High** 做独立 review 与把关，严禁消耗 `claude` CLI 额度。
- **大方向主推与核心代码库架构（Astra `6.3 xhigh / high` + `6.2 sol max` / `Neon` 实现席）**：大方向架构决策、核心引擎演进与 `src/{core,app,domain,network,ai,features,world,save,physics,contracts}/**` 所有权继续由 **`gpt-6.3-astra`（大方向/复杂架构用 `xhigh`，明确续跑/常规轮次用 `high`，Codex CLI 必传 `-c 'model_auto_compact_token_limit=230000'`）** 主导推进；具体实现代码可由 Astra 直接在 Codex 内派发 **`gpt-6.2-sol max`** 子代理，或按实时 `agy` / `GPT` 额度余量与任务复杂度交由本地 **`Gemini Neon (Medium / High / XHigh)`** 并行推进（见 §2、§4.5 与 `CLAUDE.md` §1、§2.4、§4、§6.5）。

### 4.4 Gemini Helium 体素建模分级、云端回包抽检与 Token 纪律（2026-12-21 定版，2026-12-22 强化）
- **云端 Web 会话 100% 保持 `Gemini Neon`**：`Session 2 / 4 / 5 / QA` 一律独占运行在 `Gemini Neon` 进行批量资产生产与审查，**不得降级或切换云端 Web 会话至 Helium**。
- **本地 `Gemini Neon` 严格 Token 纪律（2026-12-22 / 2026-12-23 用户强制规范）**：本地 **`Gemini Neon (High / XHigh)`** 仅用于**核心引擎、运行时、架构、工程工具链与串行主干集成编码**（推理档位按 §4.5 择档）；**严禁将其用于轻微/局部资产润色、细节微调或单件回包小修**。
- **本地 `Gemini Helium` Tier-1 建模正式放行**：依据 2026-12-21 三资产 A/B 对比试点结论（`HELIUM_VS_NEON_PILOT_REPORT.md`），正式批准**本地 `Gemini Helium (High / XHigh)`**（`gemini-helium-high` / `gemini-helium-xhigh`）承接 **Tier-1 体素/资产工作**：
  - 纯数据侧车补全与规范化（`atomicSpec` / `fluidContainers` / `eyeSockets`）；
  - 干容器改造（移除静态水体、补闭合容器壳与流体端口元数据）；
  - 历史命名去碰撞与规范别名登记（历史双变体共存已于 2026-12-24 全面退役，新资产一律执行单一黄金版本与 [`specs/NAMING_AND_SINGLE_VERSION_SPEC.md`](specs/NAMING_AND_SINGLE_VERSION_SPEC.md)）；
  - 确定性骨骼/绑定（rig）与门禁 Bug 修复；
  - 小型刚体实用道具（small rigid utility props）。
  - 所有 Tier-1 产出均须过 `scripts/engineering/check-asset-quality-regression.mjs` 与 `scripts/engineering/render-voxel-contact-sheet.mjs` 离线多角度渲染复验（遵守 [`docs/voxel_v3_skills/21_UNIFIED_ASSET_STANDARD.md`](docs/voxel_v3_skills/21_UNIFIED_ASSET_STANDARD.md)、Option B 眼部规范与零 `three` 导入）。
- **Tier-2 / Tier-3 精雕资产锁定云端 `Gemini Neon`**：新建建筑、建筑立面浮雕、主城地标、新关节生物与英雄道具一律锁定 **Neon**（优先走 100% `Gemini Neon` 的云端 Web Session 批量队列）。未来若拟将 Helium 扩档至 Tier-1 之外，仍须先走 §1.1 小批量 A/B 出样并经用户拍板。
- **轻微资产问题 / 云端回包局部缺陷唯一双路由（2026-12-22）**：当云端 Web 会话（`Session 2 / 4 / 5 / QA`）交付 ZIP 后，允许本地 **Helium** subagents 通过 `scripts/engineering/render-voxel-contact-sheet.mjs` 离线多角度 PNG 抽检；检出的任何轻微/局部资产问题或小缺陷**必须且只能**走以下两条路由之一（**禁止消耗本地 `Gemini Neon`**）：
  1. **本地即时修复**：派发给本地 **`Gemini Helium (High / XHigh)`** 原地修复，并强制附离线 PNG 视觉复验；
  2. **批次合并返修**：直接并入**下一批云端 Web Session 队列**（100% `Gemini Neon`）统一处理。

### 4.5 多模型分级择档与额度均衡纪律（2026-12-23 确立；2026-12-24 细化全档位）
- **核心原则：按任务真实复杂度择档，兼顾 `agy` 与 `GPT` 周额度，但绝不“为了省而省”牺牲质量**：
  - **`Gemini Neon (Medium)`**：机械化或低歧义工程操作——干净分支 `ff-only` 合入与推送、1–2 文件小修补（如单行门禁修复、重跑确定性导出脚本）、文档/规范索引同步、常规门禁复跑。
  - **`Gemini Neon (High)`**：边界清晰的标准工程实现——明确规格的功能接线、Schema/CLI/导出工具开发、单测/无头测试套件、单域着色器/GDScript/JS 实现、多包串行合流。
  - **`Gemini Neon (XHigh)`**：仅限真正高复杂度/高歧义/硬数学任务——棘手跨引擎确定性/显存/GPU 帧时根因、复杂算法原型、多席位深度冲突解耦（不再默认用于常规任务）。
  - **`Gemini Helium (High / XHigh)`**：信息收集、全仓盘点、白板轻量运维、Tier-1 侧车/干容器/rig 门禁修复与离线图抽检（默认 `High`，复杂几何或高风险排查升 `XHigh`）。
  - **`agy-sg` `claude-opus-5-5-high`**：必要时对重大架构方案、Godot 组件选型或关键技术决策执行独立评审（review）。
  - **`Astra`（`gpt-6.3-astra xhigh / high`）+ `gpt-6.2-sol max`**：大方向规划与核心引擎主线由 `Astra 6.3` 掌舵（重度规划/关键架构 `xhigh`，清晰续跑/设计修订 `high`）；具体实现代码可由 Astra 直接派发 **`gpt-6.2-sol max`** 或交本地 **`Neon (Medium/High/XHigh)`** 执行，按当周 `agy` 与 `GPT` 实际余量与任务复杂度动态分配。
  - **按需升档**：低/中档执行若遇意外深层根因或跨层难题，立即升档处理，不硬扛、不降质。

---

## 5. 前端与游戏 UI 设计铁律（2026-12-24 用户强制规范）
- **核心原则（适用全仓 Web 展馆前端与 Godot 桌面端游戏 UI / HUD / 角色工坊 / 面板）**：
  - **Avoid unnecessary secondary labels and descriptions. Let the layout do the explaining.**（严禁堆砌多余的次级小标签、副标题、眉标和冗长解释文案；靠清晰的空间留白、对齐、层级与视觉分组自然传达含义。）
  - **Avoid using mono font in UI.**（UI 界面中禁止使用等宽字体 `monospace` / `ui-monospace` / Godot 等宽字体资源，统一使用 `--cc-display` 衬线标题与 `--cc-copy` 无衬线正文及原生界面字体；仅原始代码/日志/显式开发者调试台可按需例外，且默认对玩家隐藏。）
- 同步落盘于 [`CLAUDE.md`](CLAUDE.md) §7、[`docs/ASTRA_UI_AND_PERF_ENGINEERING_STANDARDS.md`](docs/ASTRA_UI_AND_PERF_ENGINEERING_STANDARDS.md) §1.1 与 [`docs/PRODUCTION_WORKFLOW.md`](docs/PRODUCTION_WORKFLOW.md)。

---

## 6. 2026-12-24 存量微批次极致精修铁律（生物与服装暂缓扩量）
- **暂缓扩量，先精修存量**：生物与服装暂停或放缓净新增。优先对全库存量 `408` 只生物（`creature` + `fauna` + `pet`，几何建模 + 全动作细粒度抽帧与物种匹配）和 `287` 件服装（NPC / 主角穿身贴合度，消除松垮空隙与拟合退化）做微批次深度打磨。波次真源为 [`data/asset_standards/deep_polish_waves_v1.json`](data/asset_standards/deep_polish_waves_v1.json)（`CREATURE-DEEP-QA-W01..W17`、`NPC-GARMENT-FIT-QA-W01..W12`，由 `node scripts/cloud/generate-deep-polish-waves.mjs` 确定性生成）。先后顺序：蹄类（马、鹿、驴的头颈衔接与蹄部）→ 厚足巨兽（猛犸、犀牛、熊的柱状足垫）→ 精灵、树精等妖精类人形。哥布林与巨人是用户认可的质量下限，返工绝不能让它们退步。
- **强制微批次上限**：QA 单波约 `24` 件，最多 `10` 路真子代理并行，**每个子代理只查 2–3 件**。生物必跑 `node scripts/engineering/render-creature-motion-filmstrip.mjs --entry <id> --all-actions --frames 8 --anatomy-closeups --out-dir <dir>`，服装必跑 `node scripts/engineering/render-garment-fit-sheet.mjs --entry <id> --out <png> --json-out <json> --races human_male,human_female,elf_female,catfolk_male`，逐帧识图，并对照 `summary.json` 的 `overallAuditPriority` 与拟合 JSON 的 `overallFitVerdict`。Builder 按 QA 微波次返工队列推进，**每个子代理只精修 1–2 件**；交付前用同一工具自检复验通过，并且零拟合退化：`node scripts/export/wardrobe/compile-wardrobe-index.mjs --mode legacy` + `node scripts/export/wardrobe/bake-runtime-wardrobe.mjs` + `node scripts/engineering/check-wardrobe-motion.mjs --summary`，逐件比对改动前后的准入种族对与 runtime `pairs`，有退化就留在原版本返工。
- **白板连续接力，严禁中途询问**：QA 与 Builder 严格按白板自动串联下一波，绝不停下来问用户是否继续。
- 同步落盘于 [`CLAUDE.md`](CLAUDE.md) §8 与 [`docs/PRODUCTION_WORKFLOW.md`](docs/PRODUCTION_WORKFLOW.md) §0。

---

## 7. 2026-12-25 主城严控规划图与无头审图机位永久铁律（用户强制规范）
- **主城严禁随机生成（严格按建筑规划图落位）**：五大主城（首城灰帆港 [`data/worldgen/capitals/greyharbor_masterplan.v1.json`](data/worldgen/capitals/greyharbor_masterplan.v1.json) 及注册表 [`data/worldgen/capitals/capitals_registry.v1.json`](data/worldgen/capitals/capitals_registry.v1.json)）在 `masterplanBoundsXZ` 边界内**严禁启用随机生成或随机散点**（`proceduralFallbackAllowed: false`、`randomScatterAllowed: false`）。每条道路横断面、广场环带、建筑地块、挡土台地、路灯、长椅、商摊、树冠与道具均须由规划图 JSON 显式声明并通过 [`scripts/engineering/check-capital-masterplan.mjs`](scripts/engineering/check-capital-masterplan.mjs) 与 `rust/seed_core/src/urban_grammar/capital_masterplan.rs` / `godot/scripts/v5_capital_masterplan_loader.gd` 硬校验（0 碰撞、0 活动环侵入、0 缺失资产）。主城边界外的野外区域继续保持确定性种子程序化生成。
- **无头离线审图机位必须整洁可读（禁拍怪异/贴地/遮挡角度）**：凡执行无头世界快照或离线 PBR 回放审图时，**严禁**产出贴地路缘角落、直视空墙、树冠/立柱遮挡或穿模切地机位。所有检查机位必须经过视线/碰撞自检（`1.65m` 玩家平视街景或明确建筑全景构图，如 `masterplan_cameras[]`），直接、清晰地呈现主城地标、连续街墙、广场生活组团、道路边界衔接与宏观山脉地形。
- **本地精修闭环持续沉淀 Skill 24**：本地 subagent 精修核心建筑、独立种族、核心生物与微体素材质套件时，持续执行 [`docs/voxel_v3_skills/24_LOCAL_SUBAGENT_DEEP_POLISH_LOOP.md`](docs/voxel_v3_skills/24_LOCAL_SUBAGENT_DEEP_POLISH_LOOP.md) 闭环（改前出图 -> 数值诊断 -> 原地单版精雕 -> 改后识图 -> 严烘与零回归门禁 -> 追加经验至 Skill 24 演进日志），与云端 `qa-1225`/`builder-1225` 保持严格零重叠。

---

## 8. Reuse-First & Single Source of Truth (SSOT) Governance
- **Authoritative Registry**: Every orchestrator and subagent must read [`docs/REUSE_AND_SSOT_REGISTRY.md`](docs/REUSE_AND_SSOT_REGISTRY.md) and grep existing code before creating any new helper, shader, data mirror, or preview page.
- **Zero Parallel Reinvention**: Extend canonical pipelines instead of duplicating them: `godot/data/armory_v1.json` (`grip_m`/`tip_m`/`axis_m`), Godot `CombatVfxActors` + `seed_combat_vfx.gdshader` (zero `ParticleProcessMaterial`, no duplicate `StandardMaterial3D` ribbons), WebGL2 `KinematicCombatAndSpellVfx3D.js` + `combat-vfx-lab.html` (no CPU software-rasterizer mockups), `compile-motion-program.mjs` -> `motion_program.v2.json` (1:1 with `CreatureVocabulary.v2MigratedActions.canonical`), `FamilyVisuals.js` `look` tuple, Rust `ecology_ai.rs` + `SeedNpcAgentNode` (zero monster AI in `world_life.rs`).
- **Mandatory Gate**: Run `npm run eng:ssot-governance` (supports `--json`, `--strict`, `--sync`) before serial integration/commit. Always edit canonical `data/` sources and sync mirrors via scripts.


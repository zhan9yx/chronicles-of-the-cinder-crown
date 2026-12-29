# 总控执行单 / 唯一入口路由与生产规范

## 0. Subagent 唯一入口路由与拓展反馈规范

**2026-12-24 存量微批次极致精修铁律（生物与服装暂缓扩量）**：

- **暂缓扩量，先精修存量**：生物与服装暂停或放缓净新增。优先对全库存量 `408` 只生物（`creature` + `fauna` + `pet`，几何建模 + 全动作细粒度抽帧与物种匹配）和 `287` 件服装（NPC / 主角穿身贴合度，消除松垮空隙与拟合退化）做微批次深度打磨。波次真源为 [`data/asset_standards/deep_polish_waves_v1.json`](../data/asset_standards/deep_polish_waves_v1.json)（`CREATURE-DEEP-QA-W01..W17`、`NPC-GARMENT-FIT-QA-W01..W12`，由 `node scripts/cloud/generate-deep-polish-waves.mjs` 确定性生成）。先后顺序：蹄类（马、鹿、驴的头颈衔接与蹄部）→ 厚足巨兽（猛犸、犀牛、熊的柱状足垫）→ 精灵、树精等妖精类人形。哥布林与巨人是用户认可的质量下限，返工绝不能让它们退步。
- **强制微批次上限**：QA 单波约 `24` 件，最多 `10` 路真子代理并行，**每个子代理只查 2–3 件**。生物必跑 `node scripts/engineering/render-creature-motion-filmstrip.mjs --entry <id> --all-actions --frames 8 --anatomy-closeups --out-dir <dir>`，服装必跑 `node scripts/engineering/render-garment-fit-sheet.mjs --entry <id> --out <png> --json-out <json> --races human_male,human_female,elf_female,catfolk_male`，逐帧识图，并对照 `summary.json` 的 `overallAuditPriority` 与拟合 JSON 的 `overallFitVerdict`。Builder 按 QA 微波次返工队列推进，**每个子代理只精修 1–2 件**；交付前用同一工具自检复验通过，并且零拟合退化：`node scripts/export/wardrobe/compile-wardrobe-index.mjs --mode legacy` + `node scripts/export/wardrobe/bake-runtime-wardrobe.mjs` + `node scripts/engineering/check-wardrobe-motion.mjs --summary`，逐件比对改动前后的准入种族对与 runtime `pairs`，有退化就留在原版本返工。
- **白板连续接力与 Drive 单文件 `<= 6.0 MB` 硬上限，严禁中途询问**：QA 与 Builder 严格按白板自动串联下一波，绝不停下来问用户是否继续。因 Web Session Drive 工具单文件上传/下载上限约为 **~9 MB**，本地与云端双向所有单文件 ZIP **一律硬控在 `<= 6.0 MB`（脚本硬拦截 `> 7.5 MB`）**——本地增量 delta 自动剔除 `rust/` 与无关引擎脚本并分片为 `*_cloud_part01.zip` / `part02.zip`（每片 `<= 5.5 MB`），云端回包超 `6.0 MB` 时自动压缩证据图或拆分为 `part01/part02` 并写入 `OUTBOX_*.json`。
- 同步落盘于 [`CLAUDE.md`](../CLAUDE.md) §8 与 [`AGENTS.md`](../AGENTS.md) §6。

2026-12-23 新增收件入口。全部资产按[全品类通过与接入标准](architecture_research/ALL_CATEGORY_ASSET_PASS_AND_INTEGRATION_STANDARDS.md)分别验证制作证据与真实接线。可穿戴件另读[英雄素体与分骨穿衣标准](architecture_research/HERO_WEARABLE_STANDARD.md)。候选包未通过两项检查前不得按正式入库计数。既有冻结、授权、写锁和视觉定版流程继续执行。

所有开工的 subagent / 云端会话必须先读 [`CLAUDE.md`](../CLAUDE.md)，再通过下表**唯一入口**定位到目标 workflow、必读 Skill、写锁边界与验真门禁：

> **当前主线与状态同步（`2026-12-29` Batch #5 全域 12 线串行合流基线 — `origin/main@07771162+` / Showcase Gen 58 `28799cab`；详见仓库权威交接真源 [`docs/REPO_SYNC_AND_HANDOFF.md`](REPO_SYNC_AND_HANDOFF.md)）**：
> - **Batch #5 串行合流里程碑（12 路隔离工作线全量合流 + 4 项跨线协同修复 + `193` 件增量桌面 GLB 重烘 + Showcase Gen 58 发布）**：
>   - **全栈门禁全绿**：Rust `cargo build --release -p seed_gdext && cargo test --workspace` **`1,080/1,080` PASS（147 套件，0 失败，0 告警）**、Godot 4.7.2 `--headless` **`21/21` 全绿**（`0` 错/`0` 脚本错误/`0` 孤儿与 RID 泄漏：`headless_boot_perf_budget` 58/58 / **`interactive_ms=3,233.0 ms`** / `convergence_ms=20,581.9 ms` / `static_mb=2,996.0 MB`、`headless_world_integration_wave2` 94/94、`headless_round4_regional` **19/19** / `batches=287<=395`、`headless_world_infra_mod3b_and_towns` **565/565**、`headless_water_shore_ground_craft` **107/107**、`headless_horizon_backdrop_and_flagships` **228/228**、`headless_bld4_grand_flagship_halls` 315/315、`headless_int2_dressed_interiors_and_subportals` 246/246、`headless_v5_capital_masterplan` 346/346、`headless_w2_postroad_and_wilds` 65/65、`headless_city_wilderness_richness` 83/83 / `avg_process_ms=9.129 ms`、`headless_combat_spell_vfx_revamp` **181/181**、`headless_v7_wardrobe_migration` **234/234**、`headless_v7_presets_and_expressions` **424/424**、`headless_v7_rig_and_motions` **4,842/4,842**、`headless_mount_saddle_decoupling` **188/188**、`headless_creature_motion_revamp` **15,543/15,543**、`headless_ecology_ai_and_skills` **92/92**、`headless_r6_studio` 357/357、`headless_m2_08_city_dressing` **244,755/244,755**、`headless_v03_terrain_pbr` 226/226）、`eng:contracts` `26/26`、`eng:ssot-governance --strict` `8/8`（`0` `ParticleProcessMaterial`）、`check-single-version-naming` `4,090` 条 0 错、`eng:world-tags` & `check-world-tags` `3,074+1,016=4,090` 0 错、`check-copy-and-ip --strict` `5,921` 文件 0 错、`check-motion-quality --all --strict-flee-parity` **`614/614` clean / `0` issues**、`check-wardrobe-motion --summary --no-report` PASS、`check-interior-assets --strict` PASS、Node 7 组 Batch #5 单测 **`40/40` PASS**；
>   - **12 线合流成果与协同收口**：合入 `CLAUDE.md` §9.3（`d7f4b7b8`）、Item 6 Wave `I6-W01 + R1` 87 栋零哑光建筑（`82448d4e`）、`INT-M01..M16`（`76b565fd`）、全部 `115/115` 坐骑去烤鞍与 6 骆驼背峰融合（`5e45a33d`+`a468bf7e`）、W2-INT 10 景展拍脚本（`83d07ccd`）、V7 Hybrid Final 24 发型/16x16 眼/下颌颈部暖色 AO（`c294436e`+`96dae564`）、271 存量服装 + 14 Tier-3 + 8 款 `1.5625cm` C 握手套全量迁入 v7 Option-3（`dc05ceda`）、生物全物种动作重构 + 9 大生态群落 AI + 14 专属技能（`c4f651cf`+`58be220a`）、4 阶段 3 阶战技/法术 VFX 与微体素粒子群（`60ea390a`+`b321325e`）、`WP-BOOT-PERF-2` `3.23s` 首帧交互与非阻塞加载遮罩（`a9e914d6`）、Rust 五环阶梯有机村落（`976e5632`）、微体素阶梯河岸/零条纹草皮/Beer-Lambert 涟漪水体（`5bc936bb`+`e0101901`+`2dec27b3`）、五城 360 度外环建筑群/远景地貌/10 座旗舰外立面（`1a80b04b`）、`WP-MOD-3B` 码头/石拱桥/村镇/林地色带治理（`ebe3a799`+`7f2fbd6d`）及跨线协同修复（`c178a27d`+`07771162`）；`193/193` 修改与新增桌面 GLB 增量重烘零失败；**Showcase Gen 58**（`28799cab`，carry-forward `--keep 2`）已上线 `origin/gh-pages`。
> - **Batch #4 既合流基线（`aee28665..3a0a88f4` / Showcase Gen 57 `50a6b5aa`）**：保留 `WP-BOOT-PERF` Phase-1、`V7-CHAR-1/2/3` 17 种族/3 英雄素体与 27 骨 Teardown 绑定基线。
> - **Batch #3 既合流基线（`46106158..68a11d4a` / Showcase Gen 56 `aeed399d`）**：保留 100% 五城 10 座 Tier-3 无缝地标厅堂（`WP-BLD-4`）、离线 CPU PBR 活天空/双层云/极光（`W2-02`）、269 驿道边沿件 + 16 小景 + 9 坡地台基建筑 + 3 模块拼装桥（`W2-07+WP-BLD-2+WP-MOD-3`）、Rust 四层高密室内陈设 + `RoomCustomizer` + 嵌套子门户（`WP-INT-2`）、生物抢修 A/B/C 线（74/74 重烘）与 115 坐骑鞍具解耦 + 8 款可换 3D 鞍具。
> - **云端持续运转白板（单命令精简 Delta + 双席合满 `15` 路真 `c_...` 子代理）**：
>   - `session_builder` 与 `session_qa` 采用 `repo_a6943633_shard01..08.zip` + 精简增量 `delta_a6943633_to_<sha>.zip`（自动排除重型 Godot 二进制缓存，含 `/tmp/dod_repo` 磁盘空间防爆策略），并通过 `preStagedQueue[]` 多波自串联永不停机。
>   - 全库 **2,934/2,934 严格单一黄金版本**（`0` 双变体、`0` 历史豁免、`0` 语义错配、`qualityBlocked = 0`），展馆（`gh-pages` Gen 42）与 Godot/Rust 同源直读 `specs/` 与 `data/asset_standards/`。
> - **方案 C+（Godot 4.7 + Rust `gdext`）源码全面本地化（`Session 0` 已自 2026-12-21 退役）**：全部核心引擎、Godot/Rust、JS 运行时、展馆前端与工程脚本按复杂度与额度自适应分配本地 `Gemini Neon (High/Medium)` / `Claude Opus 5.5 (High/XHigh via agy-sg)` / `Gemini Helium (High)`，在隔离 worktree 按零重叠 `writePaths` 并行推进（重型门禁/构建串行）；macOS 下所有 Agent 自动化 Godot 验证与资源导入**100% 强制携带 `godot --headless`**。
> - **全栈彻底停用 `Hydrogen`，启用统一资产标准与生产冻结门禁（WP-AC00..WP-AC31）**：全部 28 类资产、47 项标准与 11 份品类规则文件以机读真源 [`data/asset_standards/registry.v1.json`](../data/asset_standards/registry.v1.json) 及顶层 [`specs/README.md`](../specs/README.md) 冻结，统一入口为 [`scripts/engineering/check-asset-standard.mjs`](../scripts/engineering/check-asset-standard.mjs)、[`scripts/engineering/plan-asset-checks.mjs`](../scripts/engineering/plan-asset-checks.mjs) 与 CI [`.github/workflows/asset-standard.yml`](../.github/workflows/asset-standard.yml)。**任何新品类进入批量生产队列前必须先注册标准文件、正反例夹具与真实存在的运行时消费者入口**，严禁兜底归类（如 `misc`/`other`）。
> - **云端批量资产 + Google Drive 白板独立 QA + 零 AI 合入发布**：批量资产继续由云端 `Session 2 / 4 / 5`（100% `Gemini Neon`，绝不降级）自推进，通过 Google Drive 白板（[`scripts/workflow/whiteboard-cli.mjs`](../scripts/workflow/whiteboard-cli.mjs)、[`scripts/workflow/watch-drive-whiteboard.mjs`](../scripts/workflow/watch-drive-whiteboard.mjs)）协同 `Session QA` 按 [Skill 23](voxel_v3_skills/23_VISUAL_QA_AND_INSPECTION_METHODOLOGY.md) 7 大质检支柱核验；合入与发布统一走零 AI 确定性流水线 `npm run asset:land-publish`（[`scripts/engineering/land-staged-assets.mjs`](../scripts/engineering/land-staged-assets.mjs)）+ `npm run showcase:sync`（[`scripts/showcase/sync-and-deploy-pages.mjs`](../scripts/showcase/sync-and-deploy-pages.mjs)）与 carry-forward `gh-pages`（[`scripts/build/carry-forward-pages-assets.mjs`](../scripts/build/carry-forward-pages-assets.mjs)）；轻微局部瑕疵交本地 `Gemini Helium` 离线出图直修或并入下批云端队列。
> - **已锁定视觉、角色与动作 V2 标准**：生物/人形眼部唯一锁定 **Option B**（纯数据 `eyeSockets[]` + 语义材质 `eye_cornea` ID `30` / `eyelid_skin` ID `31` / `skin_living` ID `32`，零重复眼、零 `SphereGeometry`）；人形精雕锁定 **Rev C3**（Tier C `0.010 m` / Tier B `0.012 m`）+ [`FacialExpressionContract.js`](../src/content/packs/shared/FacialExpressionContract.js) 12 预设；模块化换装锁定 **Opt 1/2/3**（[`data/characters/garment.schema.json`](../data/characters/garment.schema.json)、[`data/characters/appearance.schema.json`](../data/characters/appearance.schema.json)、[`src/avatar/CharacterAssembler.js`](../src/avatar/CharacterAssembler.js)、[`src/dev/showcase/CharacterStudio.js`](../src/dev/showcase/CharacterStudio.js)）；动作系统锁定 **Motion V2**（[`data/motion_library/v2/rig_topologies.json`](../data/motion_library/v2/rig_topologies.json)、[`scripts/export/compile-motion-program.mjs`](../scripts/export/compile-motion-program.mjs)、[`src/dev/showcase/MotionStageV2.js`](../src/dev/showcase/MotionStageV2.js)）。
> - **Turn 24 用户三项裁决继续生效**：见 [C+ 总蓝图](architecture_research/12_astra_godot_seed_master_blueprint.md) §5 与 [试点主城决策简报](city_bibles/pilot/decisions_and_blueprint_notes.md)——① 首座主城须先过规划图/概念图审阅门；② 联机与长期运营非 P0、架构解耦；③ 桌面基线须流畅适配 NVIDIA RTX 30 系且提供画质档位切换；含大水景/大布料件严守空置闭合水容器与视觉拍板放行。

| 任务类型 | 目标 Workflow / 必读规范 | 允许写入范围 | 必跑验收 / 交接 |
|---|---|---|---|
| **存量生物 / 服装微批次深度精修（2026-12-24 起优先于扩量）** | 本节上方铁律、[`deep_polish_waves_v1.json`](../data/asset_standards/deep_polish_waves_v1.json)、[Skill 11](voxel_v3_skills/11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md)、[Skill 17](voxel_v3_skills/17_CREATURE_FAMILIES_AND_VARIANTS.md)、[英雄素体与分骨穿衣标准](architecture_research/HERO_WEARABLE_STANDARD.md) | QA 每子代理 2–3 件只读出图；Builder 每子代理 1–2 件，只改波次内指定 ID 的 `sourceFile` | `render-creature-motion-filmstrip.mjs --all-actions --frames 8 --anatomy-closeups` 或 `render-garment-fit-sheet.mjs` 自检复验；服装另跑 legacy 编译 + bake + `check-wardrobe-motion.mjs --summary`，零准入退化 |
| **统一资产标准、冻结门禁与 CI（WP-AC00..WP-AC31）** | [`registry.v1.json`](../data/asset_standards/registry.v1.json)、[Skill 21](voxel_v3_skills/21_UNIFIED_ASSET_STANDARD.md)、[Skill 22](voxel_v3_skills/22_HUMANOID_CRAFT_AND_EXPRESSION_STANDARD.md)、[Skill 23](voxel_v3_skills/23_VISUAL_QA_AND_INSPECTION_METHODOLOGY.md) | `data/asset_standards/*.v1.json`、`scripts/engineering/{check-asset-standard,plan-asset-checks,check-motion-quality,check-asset-quality-regression}.mjs`、`.github/workflows/asset-standard.yml` | `check-asset-standard.mjs --self-check`、`plan-asset-checks.mjs`、`compile-motion-program.mjs --check`、`tests/asset-standard-integration.test.js` |
| **云端批量资产 + Drive 白板 QA + 零 AI 合入发布** | [Skill 21](voxel_v3_skills/21_UNIFIED_ASSET_STANDARD.md)、[Skill 23](voxel_v3_skills/23_VISUAL_QA_AND_INSPECTION_METHODOLOGY.md)、[`whiteboard-cli.mjs`](../scripts/workflow/whiteboard-cli.mjs)、[`land-staged-assets.mjs`](../scripts/engineering/land-staged-assets.mjs) | 云端 `Session 2 / 4 / 5`（100% `Gemini Neon`）独立新模块 + `Session QA` 白板验签；本地零改动已有 tracked 文件，仅经 `land-staged-assets` 合入 | 云端离线多角度出图 + 识图原地修复、Drive 白板签收、`npm run asset:land-publish`、`npm run showcase:sync`、carry-forward `gh-pages` |
| **Turn 24+ 方案 C+（Godot 4.7 + Rust 内核，本地 Neon XHigh）** | [C+ 总蓝图](architecture_research/12_astra_godot_seed_master_blueprint.md)、[M1 已发快照](architecture_research/session0_m1_dispatched_snapshot.md)、[试点主城决策简报](city_bibles/pilot/decisions_and_blueprint_notes.md) | 仅按工作包精确 `writePaths` 由本地 Neon XHigh subagents 在隔离 `share` worktree 并行实施（`Session 0` 已退役） | 写锁差集、`node --test`、`cargo test`、`godot --headless`（强制无头红线）；主城白盒须先过用户视觉审图门 |
| **Turn 23 The Seed 主循环与房主世界** | [AK 终审](#turn-22ak)、[23 入口](#turn-23)、[实施方案](TURN23_WORLD_MODEL_PLAN.md) | [53 席精确写锁](engineering/astra_turn23_fleet.json)，宿主隔离 share 分波，BA 单线程接主入口 | 宿主核验锁差、拒绝与自动化门禁，Astra 按摘要验收。重型门禁统一串行 |
| **Turn 22 底层世界模型与核心引擎** | [21 二审与专项放行](#turn-21-review)、[22 入口](#turn-22)、[方案与 AC2 裁决](TURN22_CORE_ENGINE_CONSOLIDATION_PLAN.md) | [37 席写锁](engineering/astra_turn22_fleet.json)，宿主隔离 share 分波，末波 AK 单线程 Astra | 定向双严检和拒绝回放，逐包复核合入，重型门禁由宿主串行。素材放行按二审，扩展包仍关闭 |
| **Turn 21 个体成长、副职业与涌现动作** | [20 二审](#turn-20-review)、[21 入口](#turn-21)、[接口与 49 族矩阵](TURN21_EVOLUTION_ACTIONS_AND_SUBCLASS_PLAN.md)、[21AG 终审与退回](#turn-21ag) | [逐席授权表](engineering/astra_turn21_fleet.json)，宿主隔离 share 分波，AG 单线程 Astra | 前波复核合入后再开下一波。逐席定向回归与双严检，宿主串行全库。生物核查及派发先过本轮放行条件 |
| **Turn 20 通用世界与 NPC AI** | [19 二审](#turn-19-review)、[20 入口](#turn-20)、[20U 终审](#turn-20u)、[方案及接口](TURN20_SEED_AND_NPC_AI_PLAN.md) | 只按 [A–U 逐文件授权](engineering/astra_turn20_fleet.json)。宿主隔离 Neon，前波合入再开下一波，U 为单线程 Astra | 先关两项 P0。每席定向回归和双严检，U 查非测试消费者与跨系统回执，宿主统一串行终验 |
| **通用世界接线与下一轮引擎扩展** | [Turn 18 框架](UNIVERSAL_WORLD_FRAMEWORK_PLAN.md) §4–5、[18B 复审](#turn-18b)、[Turn 19](TURN19_SEED_PLAN.md)、[19O 复审](#turn-19o) | 按 [18 席位表](engineering/astra_turn18_fleet.json) 或 [19 席位表](engineering/astra_turn19_fleet.json) 的单席精确授权。低额度模式由宿主按 AGENTS.md §2 临时锁定 Neon，Astra 单线程收口 | 每席定向测试和双严检，逐包人工审查实际调用和拒绝路径。宿主串行跑 §5，旧资产另按 Skill 20 签收 |
| **所有新作、返工与批注二审** | [Skill 20](voxel_v3_skills/20_LOCAL_ASSET_REVIEW.md)、[Skill 23](voxel_v3_skills/23_VISUAL_QA_AND_INSPECTION_METHODOLOGY.md)、[第三批诊断](TURN17_WORLD_REVIEW.md)、[逐件检查](review_annotations/batch_20261216_03_review.json)、[实建清单](review_annotations/batch_20261216_03_inventory.json) | 作者只写指定新模块、旁单与证据，主控锁计划与集成，云端 `Session QA` 或本地 `Gemini Helium` 执行多角度抽检与直修（`Hydrogen` 已彻底停用） | 精确 ID、双档实建、`check-asset-standard.mjs`、离线多角度出图 + 识图复验全部完成才交用户 |
| **核心引擎 / 架构重构 / 协议拓展** | [架构审计](PROJECT_ARCHITECTURE_AUDIT.md)、[Astra 会话登记](ASTRA_SESSION_REGISTRY.md) | **仅限 Astra（`01a277a9` 及其直派席位）** 维护核心 `src/**`（除 `src/dev/**`、`src/content/**`） | `eng:health`、`eng:contracts`、`tests/*.test.js`、`build` |
| **Turn 14 世界底座、剧情与审批工具** | [复审决策](TURN13_WORLD_REVIEW.md)、[18 席工单](ASTRA_TURN13_WORKPACKAGES.md) | [清单](engineering/astra_turn13_fleet.json)已收件，主控维护既有入口和跨席测试 | `eng:fleet -- --wave all`、`eng:review`、`tests/turn14-*.test.js`、双严检 |
| **Turn 16 动作、交互和巨构接入** | [逐条复审](TURN15_WORLD_REVIEW.md) 和 [A–P 接口](ASTRA_TURN15_WORKPACKAGES.md) | Astra 会话内直接分波，按[路径表](engineering/astra_turn15_fleet.json)复核归属。主线程持共享入口 | `eng:fleet -- --wave all`、`tests/turn16-*.test.js`、双严检、合流后串行全量验收 |
| **超高、多翼或超大占地建筑群** | [Skill 19](voxel_v3_skills/19_COMPLEX_BUILDINGS_AND_PRECINCTS.md) 与 01、08、15 | 主控持总图、地址与场址。每席一个新模块，CX 与 LA 分锁 | `eng:complex` 验布局，首件、两层转角、整址试走、成本与独立签收分开 |
| **展馆第二批动作与交互** | [原话定位](review_annotations/batch_20261216_02_indexed.md) 和 [逐件清单](review_annotations/batch_20261216_02_review.json)，按用途读 00、02、04、11、12、13、16、17 | 工厂交新增模块与证据。主控持驱动、绑定和展馆接线 | `eng:pose-sample`、`eng:atoms`、`eng:review`、实机过程与独立复验 |
| **展馆第一批世界用途二审** | [原话定位](review_annotations/batch_20261216_01_indexed.md)、[复验清单](review_annotations/batch_20261216_01_review.json)、Skills 00、01、05、08、09、15、16 | 主控持收件记录，持锁工厂改指定件，前端单独维护展馆标记 | 同 ID 已提交保留回看，改文重核。每件实建测量、同场实拍、独立审核分别签收 |
| **大建筑一步到位精雕（LA01 等）** | [LA01 派工单](voxel_v3/SESSION2_LARGE_BUILDING_DISPATCH.md)、[Skill 15](voxel_v3_skills/15_LARGE_BUILDING_DETAIL_AND_REVIEW.md)、[Skill 18](voxel_v3_skills/18_REUSABLE_COMPONENTS_AND_ASSET_INTAKE.md) | 独占单栋独立 `.js` 模块（每席严限 **1 栋**） | `eng:architecture -- --strict` + 实拍 `review.json` |
| **常规体素精细化（W04–W13 等）** | [收官派工单](voxel_v3/SESSION2_FINAL_POLISH_DISPATCH.md)、[Skill 00](voxel_v3_skills/00_CORE_VOXEL_V3_AND_ADMISSION_STANDARD.md)、[Skill 18](voxel_v3_skills/18_REUSABLE_COMPONENTS_AND_ASSET_INTAKE.md) | 获锁的 `src/content/packs/**` 指定 ID（严守 `每席上限`） | `eng:v3-admission --strict-v3`、`eng:v3-scan`、`eng:debt` |
| **独立生物专场（30 族基础与变体）** | [Skill 17](voxel_v3_skills/17_CREATURE_FAMILIES_AND_VARIANTS.md)、Skills `11–14`、`FamilyCatalog` | 原素材席移交后的指定生物包（每席 **1 只/1 变体**） | `eng:atoms --require family`、`FamilyCoverage` 同机位证据 |
| **原子构件与交互拆件专波** | [Skill 16](voxel_v3_skills/16_ATOMIC_ASSETS_AND_INTERACTION_PORTS.md)、[Skill 18](voxel_v3_skills/18_REUSABLE_COMPONENTS_AND_ASSET_INTAKE.md) | 指定家具/架具包（空架与物品解耦，仅交纯数据 `atomicSpec`） | `eng:atoms --require host/item`、`eng:fused`、争用/读档实测 |
| **阶段 A 纯短篇小说** | [短篇创作](SHORT_STORY_CRAFT_SKILL.md)和本篇需要的地方背景 | 写手只交 `docs/quest_stories/<主题>/<篇名>.md`，设定编辑另交 `.world.json` | `eng:world -- --stories` 核对词条和正文，初稿可暂不定级 |
| **独立选稿** | [选稿页](SHORT_STORY_SELECTION.md)、[录用记录](world_bible/REGISTRY_AND_SESSION3.md) | 独立编辑盲读小说后，在入选稿的旁单填写 `selection` | 摘原句说明为什么值得推荐，核对正文版本。预估体量不代表录用 |
| **阶段 B 任务改编与入包** | [任务改编 v4.1](SEED_QUEST_AUTHORING_SKILL.md)、[按行动定级](world_bible/REGISTRY_AND_SESSION3.md) | 入选稿旁单、`docs/quest_scripts/**`、`src/content/quest_packs/seed_*.js` | `eng:world`、`eng:quest-scripts`、`eng:quests`、`eng:quest-assets` |
| **整线编排与试玩** | [剧情、幕、系列与任务](world_bible/REGISTRY_AND_SESSION3.md#storyline) | Session 3 整线编辑按获批稿另交编排旁单，Astra 维护主线接入 | 校验因果和视角，同世界玩到收束，再走早退和跨幕读档。用 `eng:quests` 校验正式编排和现场旁单 |
| **通用世界观与词条注册库维护** | [设定与试读](world_bible/REGISTRY_AND_SESSION3.md)、[语言审校记录](world_bible/HYDROGEN_LORE_PROSE_AUDIT.md) | `src/content/world_registry/{00..40}`、`docs/world_bible/**` | `eng:world`、`tests/world-registry.test.js`（禁 AI 腔/生僻词） |
| **展馆前端 / 桌面玩家 UI / 角色工坊 / 动作工坊 V2 与批注系统** | [`ASTRA_UI_AND_PERF_ENGINEERING_STANDARDS.md`](ASTRA_UI_AND_PERF_ENGINEERING_STANDARDS.md)、[`src/dev/showcase/CharacterStudio.js`](../src/dev/showcase/CharacterStudio.js)、[`src/dev/showcase/MotionStageV2.js`](../src/dev/showcase/MotionStageV2.js)、`src/dev/showcase/**`、`godot/scripts/player_ui/**` | `src/dev/showcase/**`、`src/dev/{assetViewerApp,worldChronicleApp}.js`、`src/ui/**`、`godot/scripts/{player_ui/**,seed_hud.gd,seed_event_log.gd}`、`*.html` | **UI 铁律：Avoid unnecessary secondary labels and descriptions. Let the layout do the explaining. Avoid using mono font in UI.**；`tests/wp/L10-04/*.test.js`、`npm run showcase:sync`、手机+桌面实拍 |

**四条强约束（强制执行）：**
1. **缺口/新分支必须反馈**：遇无匹配 workflow 或需新增/拓展分支，**立即停止并向主控反馈**，严禁硬塞或私自发明平行流程。
2. **新品类生产冻结门禁（WP-AC31）**：任何尚未在 [`data/asset_standards/registry.v1.json`](../data/asset_standards/registry.v1.json) 登记的新资产类别，进入批量生产队列前必须先补齐 ① 机读规则文件（`data/asset_standards/<cat>.v1.json`）、② 正反例验证夹具与 ③ 真实存在于仓库的运行时消费者入口，并通过 `node scripts/engineering/check-asset-standard.mjs --check-freeze <category>`；严禁归入 `misc`/`other`/`generic` 等兜底桶。
3. **协议与交互端口可拓展**：`AtomicSpec` 当前 20 类交互端口、`FeaturePlan`/`FeaturePorts`、`FamilyProfile`、世界设定库 5 层分类均为**可拓展基线**；若现有定义无法自然表达新玩法或新交互，提交结构化拓展提案交 **Astra** 评审扩展，禁止硬套错类。
4. **核心代码库归 Astra 维护**：非 Astra subagent 严禁改动核心引擎代码（`src/core/**`、`src/app/**`、`src/domain/**`、`src/network/**`、`src/ai/**`、`src/features/**`、`src/world/**`、`src/save/**`、`src/physics/**`、`src/contracts/**`、`src/main.js`）。

---

<a id="turn-20"></a>

## Turn 20 通用世界与 NPC AI

本次是规划与二审，基线 `0fa59df`。按[方案 §3–6](TURN20_SEED_AND_NPC_AI_PLAN.md)和[精确派工表](engineering/astra_turn20_fleet.json)执行。五波 Neon 各 4 席，最后一波 Astra 1 席。每波合入点由宿主记录，先核写锁差集和实际 diff，再串行验收。席位未获授权的缺口退原锁，不在主入口兜底。冻结契约、素材包、批注归档、草稿和发布均不在本轮写锁内。

重点验居民从到岗、避雨、目击到交涉、招募和战斗的连续身份，以及四队同伴实际执行的合法动作。以同一组世界输入、回执、库存和存档对照重放。无模型、不同画质、暂停和断线均不能改写权威结果。未经实测保持实验项关闭。既有资产和新批次按原路由独立验收。

<a id="turn-20u"></a>

## Turn 20U 单线程终审

**暂缓 Turn 20 整轮签收。** 以 `3c67e11` 加本席工作树为准。A–T 合入记录来自宿主。U 只确认下列无头集成和代码复核范围。原两项 P0 的故障回放闭环，另发现可绕开主菜单的单菜服务分支，须退原锁。保留[19 二审](#turn-19-review)的历史结论。

U 串行执行[派工表](engineering/astra_turn20_fleet.json)的三条定向命令。20U 新增 11 项，连同 19、18、14 的 22 项共 33/33 通过，0 跳过。规范与文案两条严格检查各扫 4 个文件，均为 0 错误、0 警告。

### 入口与拒绝路径

- 新建和读档先按本地配置预验版本、身份与可选稀疏切片，读取失败不先释放在用会话。同世界重绑保留压力，冷恢复不重复提交，空增量不写 `seedState`。房间按活跃植物配置、版本和摘要锁定，退出或换代撤销资格。无配置不创建 Seed 会话，不请求模型，不挂 CX。
- 原帧票据只推一次。借用导演的空间证据，路径带版本、域与楼层，家具变化使旧路径失效。近邻延迟读取野外实例，离场解除引用。夜雨摊贩寻遮蔽、守卫拒绝跨层交班、同层换班、同一失窃事件复报、越权报价拒绝、同命令只成交一次均有定向断言。经 JSON 存取和原帧重建，失窃通报 ID 保持，旧报价被拒，买卖双方分别为 1 份、75 铜与 1 份、125 铜。营地真实停战报价在联机时拒付，单机重复选择只扣一次。首句同步展示，下一句只取一次，换房后旧候选失效。24 席单机测试保留人控，只让显式托管的同伴提交一次。争食和跨场景回归复用 19、18、14 套件。各段分别验证，未把它们算成一局实机通关。
- **19 餐食 P0 回放通过。** 同配方旧汤与热菜并存，宴席扣除后注入厨艺异常，真实背包、菜袋、菜单、生命值与外部奖励保持原状。重试只扣回执中的三道菜，保留热菜实例，再点不重复发奖。制作完成只登记交易目录，禁止再向账本加一份。交易系统的实装入口是 `src/systems/RegionalTradeAndCaravans.js:4081` 的 `attachDomainServices`。原可选调用未命中，实测新增 1 份面粉后英雄仍只有 2 份。改接后烹饪、生产与交易共用英雄背包，实测为 3 份，购买镜像不再加一份。读档有权威切片时，旧市场数量和整金汇总不得覆盖实例与余额。新建时原配置的 19 种食材和 2 种货物占用实际槽位，不把预览库存整包发放，读档不补发。仅旧市场或预览菜袋有货而权威背包无槽的历史权益迁移未验。
- **19 区域提交 P0 回放通过。** 真实双端会话经内存传输和线协议编解码，在区域提交处拒绝拾取及公开秘密。确认无成功事件、无修订增长、无待发补丁、秘密仍私有。逻辑断线时资格清空，凭原身份重入后两端仍无收益，恢复存储后仅拾取一次。上桌、制作、开店、交易、交任务的完整故障矩阵沿用前波结果，U 未逐条重跑。

### 新增具名导出逐名复核

从 `f43e99f` 起逐文件对照派工表生产路径，按定义模块计 **41/41 有非测试调用，0 悬空**，其中 A–T 40 个，U 1 个。表内位置为调用点，模块名省略扩展名。相同名字的两层挂接分别核算。既有导出改签名不重复计数。被调用只能证明该层有消费者，运行条件与缺口另列。

| 席位与定义模块 | 导出、生产调用点与可观察结果 |
|---|---|
| A FishingAndCookingSystem | `createDiningServingBridge` → DiningSessionCoordinator:190，核实已扣的上桌餐份 |
| C FeaturePlan、WorldCompatibility | `evaluateFeatureGraph` → WorldCompatibility:1439，能力依赖缺口。 `reviewSeed` → CampaignFactory:2450、SeedSession:700，拒绝不支持的版本 |
| D ActorDisposition | `decisionSelf` → WorldSystemPorts:805、NpcUtilityPlanner:430，读取有效属性与短时记忆 |
| E RegionActions | `runRegionAction` → HostAuthoritativeSession:658，失败退回领域变更，成功后发布 |
| F RoomCapabilities | `createRoomAdmission` → HostAuthoritativeSession:295，建立入房资格。 `reviewHandshakeCompatibility` → WorldJoinHandshake:831，拒绝不兼容。 `matchPlantDevScene` → RoomPorts:133，过滤失配阶段 |
| G LivingNpcActor | `residentRestrictions` → LivingNpcEngine:809，执行前限制居民行为 |
| H EncounterSkills、RaidCompanionBrain | `isActorIncapacitated` → RaidRuntime:192，排除失能者。 `classifyEncounterSkill` → RaidRuntime:195，识别技能用途。 `resolveAuthorizedSkills` → RaidRuntime:423，筛权限。 `coordinateRaid` → RaidRuntime:432，按席位分工 |
| J ResidentScene | `ResidentScene` → ResidentInteractions:149，现场索引、交班和移动写入权 |
| K MonsterTactics | `resolveMonsterSelf` → CampSimulation:740，读取个体状态。 `buildFoodCandidates` → CampSimulation:950，生成可争用食物候选 |
| L NpcKnowledge、NpcDialoguePresentation | `isSafePublicText` → LocalNpcLlmAdapter:50、NpcDialoguePresentation:572，拒绝越界文本。 `createNpcPresentation` → SeedSession:856，管理首句与可撤销候选 |
| M CombatChoices、MoveRepertoire | `chooseCombatAction` → LiveEncounter:246、HostRaidEncounter:335，选动作。 `revalidateCombatAction` → LiveEncounter:317、HostRaidEncounter:390，提交前复核。 `resolveSkillReach` → HostRaidEncounter:109，判射程。 `listLegalMoves` → CombatChoices:884，列合法招式 |
| N DormantRegion | `advancePressure` → RegionalTradeAndCaravans:4344，更新市场压力。 `projectCampPressure` → WildernessStream:761，重入投影饥饿。 `validateDormantRegions` → SeedStateSlice:431，验证稀疏行。 `validateDormantCommit` → SeedSession:927，拒绝过期写入 |
| O CausalTrace | `createCausalTrace` → SeedSession:877，记录本地已提交事实和后果。 `replayCausalTrace` → replay-world-decisions.mjs:252，回放。 `compareCausalTraces` → 同脚本:327，定位分歧 |
| P SpatialEvidence | `createSpatialEvidence` → UnifiedOpenWorldDirector:12329、WorldSight:54，生成版本化证据。 `parsePlacementTransform` → PackWorldHydrator:1241，恢复放置变换 |
| S PrototypeLibrary | `PrototypeLibrary` → ComplexWorld:272，按需准备原型。 `reviewComplexCompatibility` → ComplexWorld:151，阻止未审站点挂载 |
| T SeedSession、SessionServices | `createSeedSession` → WorldSystemBinding:108,375,378，分离预验与激活。 `attachSeedSession` → WorldSystemBinding:380,655，交换和释放会话 |
| T SeedStateSlice | `assertSafeSeedState` → SessionServices:99，拒绝访问器。 `createSeedStateSlice` → SessionServices:60，按序装配。 `attachSeedSession` → SessionServices:125 的 attachSeedSessionSlice，消费待恢复数据。 `computeSeedProfileDigest` → SeedSession:726，计算本地摘要。 `validateSeedStateSnapshot` → SeedSession:1194，拒绝跨世界和摘要失配 |
| U WorldSystemBinding | `validateSeedEntry` → main.js:7308,7519,8094,13414，破坏性换场前拒绝坏档 |

B、I、Q、R 无新增模块导出。B 的 `prepareOperation` 供 I 主机提交使用，I 的 `plantDevelopmentAgreement()` 供 R 的 PlantWorld 读取。Q 的 `listActors` 经 WorldSystemBinding 的 `plants.nearbyActors` 供 R 拨草采样。未以测试、导入语句或名称打印充当生产调用。

### 退回原锁与未验范围

| 级别、席位 | 证据与复验要求 |
|---|---|
| P0 A 单菜服务 | `src/systems/FishingAndCookingSystem.js:19375–19404,19490–19504` 无命令号时，合法配方字符串可在空菜袋合成 direct 菜。背包也无匹配槽时，普通菜的扣除失败可落到空的 `removeSpec`。U 菜单已挡空菜，服务仍须在有权威背包时拒绝此分支，并回放直调无收益和已核上桌不二扣。此项来自代码复核。 |
| P1 I/M/H 主机战术 | `src/network/HostAuthoritativeSession.js:4192–4197` 展开 `src/network/routes/RoomEffects.js:444–449`，只传接触目标与条件规则。会话收到的战术、视线、空间、可行走和有效属性未到主机遭遇。补齐后以真实满编主机动作验开关与人控。 |
| P1 J/G 居民 | `src/app/SeedQuestRuntimeAdapter.js:154,443` 未把 resolveActorBinding 传入 createSeedRuntime。缺显式身份的任务点无法靠外观推断。 `src/app/ResidentInteractions.js:395–399,979–1004` 与 `src/ai/npc/LivingNpcEngine.js:714–717`、`src/ai/npc/NpcUtilityPlanner.js:388–401` 的执行链未按 seed.residents 全程分流。须补真实任务点映射与关闭时的旧控制等价测试。 |
| P1 O/G/K/M/Q 决策回放 | `src/ai/npc/LivingNpcEngine.js:680` 按函数引用判定是否填充 policyExtras，U 保留原函数。 `src/ai/npc/NpcUtilityPlanner.js:446`、`src/ai/ecology/CampSimulation.js:952`、`src/ai/ecology/MonsterTactics.js:401,426,492,548`、`src/ai/ecology/families/WildPopulation.js:599,695`、`src/ai/CombatChoices.js:2064` 直接调用选择器。须接入可选观察并比对开关两侧相同决策，当前只确认事实及后果链。 |
| F/I 与 N 边界 | `src/network/HostAuthoritativeSession.js:2288–2295,2444,2541` 无护照时未发描述符，`src/network/routes/RoomCapabilities.js:893–897` 按旧生成版 1 处理，仅支持 2 的房主拒绝。保留拒绝，核实普通联机入口的身份供应。 `src/systems/RegionalTradeAndCaravans.js:4323–4355` 零跨日仍将旧市场推进至少一天，须与压力零步对照。 |

S 的 22 个 CX 保持不挂。宿主报告 LOD 2 使用 0.4 米，超过 `src/core/VoxelCraftKernel.js:135` 的 0.25 米限制与 0.3 米步高，11 件缺 inspectGrid，lobby/stair 跨档通行不一致，accessible 多通道。U 只验准备失败不挂载、保留休眠记录。宿主另报 `tests/turn19-living-stand.test.js:1057,1211,1424` 仍用旧协商，`tests/turn14-architecture.test.js:199` 保留 LA02 断言。两者待原锁复测。

资产线按宿主报告另查 `src/core/creature_motion/OralSculpt.js:59–63` 下颌穿出和素材反向 loft 调用、`src/core/asset_runtime/SpecialMaterialChannels.js:243` 灯芯别名、同目录 `KineticAndWaterDriver.js:231` 连续旋转、`src/systems/FishingAndCookingSystem.js:21872–21873` 动态餐具导入、`src/content/packs/phase2Wire.js:553–558,602–607,633` 变体名丢失及 `creature_families_core/index.js:137` 所载精英缺 createInstance。U 未改动或重测这些资产。

**未验，交宿主串行执行。** 全库测试、合同/健康/路由、双构建与 19N 产物对照，发行旧档及完整 UI 换档，真实两路线连续游玩、换加载顺序与分合帧全链对账、跨区补快照、双端满编、物理断网和残余租约、真实模型、设备 CPU 分位数、GPU/显存/过绘/回收和稳定 60 FPS，均未签收。无发布或部署。

<a id="turn-19-review"></a>

## Turn 19 二审记录

**签收 19O 四项定向修复的代码范围，暂缓整轮正式签收。** 对照 `9ca693d..137c5bd` 六个提交、16 个文件和当前调用方做静态复审。原拒收点与下游同类风险分开记录。以下行号按 `0fa59df`，测试数引用宿主记录，本次没有重跑。

| 补丁 | 二审结论与边界 |
|---|---|
| E2 `3c0232f` | `InventoryService.js:476–506,632–688` 计数和扣除共用无实例条件，互斥错误被拒。`FishingAndCookingSystem.js:18891–18926` 普通单菜分实例与旧堆，覆盖两种槽序和满包拒绝。宿主 17/17。上桌与宴席另见 P0。 |
| M2 `b819bac` | `PlantWorld.js:959–1010,1112–1180,2037–2046` 检查本地阻断、协商、版本和摘要，失配时撤旧阶段。宿主 26/26。只签镜像防护，真实能力协商交 F/I/R，联机发育保持默认关。 |
| B2 `ac8f571` | 新增 `validateRegionDeltaOperation` 被 `RegionDeltaStore.js:363` 和 `RegionSubscriptionManager.js:980` 调用。管理器对同步拒绝不再更新桶、序号和待发记录。第 1034 行尚未排除 Promise，交 20B 拒绝不兼容存储。`HostAuthoritativeSession.js:3005–3020` 显式命令检查返回。未注册操作新写拒绝，历史操作保留回放。下游提交另见 P0。 |
| L2 `27dd2a9` | `PackWorldHydrator.js:1089–1151` 先判成功再克隆，按实建键读写并保存构件证据，`BuildingVisual.js:215–285` 复核缓存元数据。缺探针仍拒签。`UnifiedOpenWorldDirector.js:2567–2583` 尚未供给实际放置探针，交 P。宿主 B2/L2 合计 69/69。 |
| 夹具 `393e2a0`、`137c5bd` | 18D.4 同步和 worker 均关微植被，测的是这个子集。Turn 14 补房间身份和生命周期桩，宿主定向 8/8。未更改运行时默认值。 |

### 两项仍阻塞整轮签收的生产路径

1. **P0 餐食身份和收益，退 20A，20U 验菜单。** `src/extensions/life/DiningSessionCoordinator.js:628–675` 按 UID、物品或配方任一命中，旧菜仍按物品扣槽。`src/systems/FishingAndCookingSystem.js:18489–18495,18668–18719` 先移出菜袋、更新好感与厨艺，再逐道按物品扣库存且不检查扣除结果。`src/main.js:12188–12212` 收到成功就刷新菜单并发收益。混合槽可能扣错实例，缺一道仍可能发奖。须按选定身份一次扣齐，失败不留菜袋、收益或回执差异。
2. **P0 领域提交与区域记录分离，退 20B/E/I。** `src/network/HostAuthoritativeSession.js:3097–3106,3143–3180,3211–3223,3248–3282,3434–3460` 在生成、拾取、开店、交易、交任务路径忽略 `recordOperation` 的空返回。外部存储在 `src/network/RegionSubscriptionManager.js:1024–1036` 拒绝时，领域可能已变更，随后仍签成功并广播。需在同一提交边界内验外部拒绝、恢复缓存及资产、延迟发布。`HostAuthoritativeSession.js:1549–1563` 显式揭示遭遇时先修改私有记录，也须随区域拒绝回滚。第 1521 行未揭示遭遇须单列隐私策略，不能为了写成功而广播秘密。

宿主在 `393e2a0` 实跑根测试 1,627/1,634，后续夹具定向通过，未重跑全量。另六项涉及裁缝房、Freeport 房间尺寸、两项 payload-evidence 与两项 v3 扫描。Phase 2 后扫描对象已变化，按当前资产复验。既有发布、门禁或定向通过均不能替代 P0 复测、整轮串行终验、双构建、19N 产物对照、真实重连与设备测量。[19O 初审](#turn-19o)保留当时的记录。

<a id="turn-19o"></a>

## Turn 19O 生产接线与拒收复核

**定向门禁通过，整轮待验。** 复审范围为 `c47a103..8592607` 和 O 的五个文件。按新增名称去重，排除移动和改签名后，A–N 在 `src` 和 `scripts` 新增 21 个具名导出，均找到非测试调用。O 将 `surfaceFrame` 接到会话，同时新增 `worldWaterUniforms` 供 `main.js` 构造水面工厂。18B 标出的五个悬空导出已由 B、D、N 接入。下表区分静态追踪、本席实测和宿主既有结果。

### 启用与撤回

- 创建应用时显式传 `worldPorts.surfaceFrame.enabled=true`。单人和主机只在 `SessionFrame.begin` 签发 presentation 票据后、Director 更新前读取最近一次已提交的模拟毫秒和现有日历。正时间差驱动季节过渡，暂停不补步。天气和包驱动各走原入口。共享河面时间在渲染末段仍读已绑定的展示秒。访客协议无主机模拟毫秒，沿用原展示路径，不能拿停放的单人时间补算。
- 天空和露天包用无遮蔽样本。植物批次按所在域和楼层取焦点样本，室内家具使用独立通道。采样已含遮蔽、风冷和可见热源。局部热源只读同域、同楼层且视线可达的设施。每张票据按通道更新已有材质变体，未逐株、逐网格另开循环。共享批次无法逐株区分树荫，包内若混用室内外材质仍需拆分注册表。
- `worldPorts.plants.hybrid`、`development`、`forage` 独立选配。保留作者的 `surfaceFrameAt`。生长需固定版本、来源秒、配置和存储支持，主机须协商。觅食者须有真实授权、位置和库存，失败不补建账户。软件渲染或天空报告缺标准导数时，展示帧统一降为 LOW。材质已编译变体仍遵守原缓存规则。
- 不传这些实验选项即可沿用旧路径。保留 18B 的 `worldSystems=false` 和独立的流送开关。勿用删档或删生长标记回退。查 `worldBinding.lastError`、`getCapabilityGaps()`、`plants.getDevelopmentStatus()`、`lastForageReport` 和批次统计。读档、换房及销毁撤回旧帧和相关订阅，不销毁借用的工厂。重新使用同一房间对象时比较房间 ID、身份和 epoch，同世界持久切片保留，旧代次查询和访客植物投影失效。

### 逐席处置

| 席位 | 对照 18B 拒收条件的结果 |
|---|---|
| A | 生产分块在 `MicroVoxelDioramaBuilder.js:5090–5101,5129,5377` 传入微植被证据并复查上传与挂载，缺证据退同步。独立调用 `StreamingPolicy.js:698` 省略全部微植被字段仍可能通过，不能据此签等价。旧 18D.4 陆块测试待改用明确关闭微植被的对照或实测空块。Worker 仍默认关。 |
| B | `SurfaceRules.js:746` 从 `SURFACE_REACTION_RULES` 建索引，`RegionDeltaStore.js:334–337` 用 `validateRegionOperation` 整批预验。存储入口已接，联机调用方的原子性阻塞见下。 |
| C | 数值楼层不冒充实测高度。四个烟道和网格检查、缺口收集与排序导出由 `WorldFacilities.js:46–125` 使用。缺烟道隔离，裁缝站仍缺。绕过标准入口的 `InteriorFurnishingRuntimeAdapter.js:42–43` 仍可能对数字调用 `.at(-1)`，需先验数组。 |
| D | `WeatherPreview.js:155` 使用 `supportsWeatherPreview`，`uiPreviewViews.js:69–72` 使用 `PREVIEW_VIEWS`。批注展示保留原始键，DOM 验收改为有界等待。宿主首波 Chrome 记录为 42 项实时天气、108 项隐藏替代，最终产物待复验。 |
| E | `ProductionService` 保留实例并核对回执，`FishingAndCookingSystem.js:16805` 查询生产回执。本席两份同款菜独立。旧堆混装待修，直接库存路径无跨档生产回执保证。 |
| F | `PlantStand`、`PlantWorld` 使用配置编译、阶段推导及两个校验器。本席实测跨日冷启动枫树升阶，形态种子不变。无增量旧档未自动升级。 |
| G | 三个帧函数由绑定、包和材质通道消费。实测露天布、水和室内水盆分域，暂停保持、缺导数和软件档降级。未测全库特殊材质覆盖。 |
| H | `WorldSystemPorts.js:663–678` 只向主机查询限定范围的临时行。O 修复缺席演员空值、同对象换房和重开。本席实测主机复用、访客隔离和内存协议重建，未测物理断网。 |
| I | `PlantBatch.js:666,805,1036,1439,1444` 使用骨架叶簇锚点、刷动容量、着色器、分档和选择函数。实测角色进入刷动列表、最多三批、卸载归零和释放。过绘及 GPU 时间仍为 unknown。 |
| J | `AtmosphereAndWeather3D.js:1337,1397–1401,3451` 驱动天光、水和效果，O 补设施水和渲染末段时钟对照。实测雨量、雾、暂停和共用时间。云风、热量等未支持能力按运行时缺口保留。 |
| K | `WildernessStream`、种群、营地和现场植物使用请求排序、站点解析及动词判定。O 补 `WildPopulation.actorPosition` 回退。两头真实野猪竞争同一批果实，只有一个库存入账，随后玩家采集失败，只发一条收成事实。 |
| L | `BuildingVisual.js:519` 和 `LayoutVariant.js:351` 使用 `evaluateFixtureBindings`，`check-asset-routes.mjs:44` 读真实入池结果。目录接通，实建入口缓存和扫掠仍阻塞。 |
| M | `PlantWorld.js:1518–1755,1894–1911,2000–2011` 接权威命令和局部展示。实测卸载再入、耗尽、读档去重和旧路径对照。访客换代无新场景时撤下旧植株。跨端配置一致性待验，普通种群动物觅食前未保证全部参与压草。 |
| N | `inspect-world-cost.mjs:329,379` 调用 `comparePairedRenderSamples` 和 `inspectSourceModules`。CLI 已接，产物、实机配对与性能签收仍待宿主执行。 |

### 退回原席和相邻写锁

以下为代码路径复核，未在 O 重跑外部失败套件。超出原席授权的相邻文件需宿主单独授锁。

1. **B 联机写入阻塞。** `src/network/HostAuthoritativeSession.js:355,3005–3015` 接外部存储并将缺省种类回落为 `custom.mutation`。`src/network/RegionSubscriptionManager.js:941–955,977–1005` 先改桶、序号、实体、哈希和待发队列，随后外部存储才按 `RegionSubjectKey.js:475–479` 和 `RegionDeltaStore.js:334–337` 拒绝未注册种类。共用同一预验，暂存变更，外部失败时不留桶或增量并返回拒绝。W8-B6-03 的 `rng-streams-and-region-deltas.test.js:500` 应改测合法写入或旧操作回放与新写拒绝。
2. **E 旧菜扣槽阻塞。** `src/systems/FishingAndCookingSystem.js:18904–18914` 的无实例菜只按物品 ID 请求，`src/domain/inventory/InventoryService.js:663–667` 按槽序可先扣同款实例。只匹配无实例槽，或有歧义时拒绝，覆盖两种排列。另将 `tests/turn18-meals.test.js:793–805` 的旧合堆预期更新为满包拒绝、原料和旧堆不变。
3. **L 实建复用阻塞。** `src/world/PackWorldHydrator.js:1087–1095,1099–1102,1124` 未传扫掠探针，写缓存用布局键，读取可能用 `BuildingVisual.js:402–416,566` 的完整键，命中时先克隆后才检查成功标志。先拒绝失败，再以同一完整键读写，提供可信包围盒探针，缺探针继续拒绝。未实测错误缓存命中。
4. **M 联机生长先保持关停。** `src/app/PlantWorld.js:957–976,1095–1114,1952` 镜像判断只比版本，未复核本地阻断原因和协商，不能证明同版本配置相同。由 M 复核旧档和未协商场景，缺一致性证据时退旧路径。此处是静态风险，未复现跨端分歧。
5. **资产另锁。** 宿主记录 `tests/interior-furnishing.test.js:94` 的 `c8_shop_brocade_tailor_atelier` 缺可信裁缝房间。W8-B6-01 两例在 `PartTransform.js:12` 缺 `cogwheel_main_dial`，`la22_homeb_gnome_cogwheel_horology.js:654–678` 的普通对象子件没有进入缓冲模板。补真实房间和可动子件，保留缺件拒绝。182 件 Hydrogen 预审及其余[资产债务](TURN19_SEED_PLAN.md)仍独立签收。

### O 定向记录与宿主边界

以下三条按顺序退出 0。集成测试 14/14 通过，含 18B 的 9 项和本席 5 项。两项严检各扫描 4 文件，均为 0 错误、0 警告。对照哈希覆盖当前旧路径和仅开视觉选项的植物、资源、荒野、世界效果及后果切片，未与旧发行版的完整存档逐字节对比。

```sh
node --test --test-concurrency=1 tests/turn19-seed-integration.test.js tests/turn18-world-integration.test.js
node scripts/engineering/check-astra-standards.mjs --strict src/main.js src/app/WorldSystemBinding.js src/app/UnifiedWorldRuntime.js tests/turn19-seed-integration.test.js
npm run eng:copy-ip -- --strict src/main.js src/app/WorldSystemBinding.js src/app/UnifiedWorldRuntime.js tests/turn19-seed-integration.test.js
```

宿主合流后按[方案 §5](UNIVERSAL_WORLD_FRAMEWORK_PLAN.md)串行终验和双构建，再跑 [N 的四条宿主命令](engineering/astra_turn19_fleet.json)，分别检查 `dist-pages`、`dist`、界面测试与 DOM 验收。首波两份产物报告各有 `missing=1`，须复核 HUD 懒依赖及未引用项。离线环境缺 `jsdom` 时单列未验。真实主游戏、断线重连、同设备同视角的盒体与混合叶簇、冷热首交互、CPU 分位数、GPU 时间、过绘、上传与回收均待实测。现阶段不签提速、桌面 60 FPS 或默认提档。

<a id="turn-18b"></a>

## Turn 18B 生产接线与复审

基线 `bb88f7e`。T 的运行样例在 `tests/turn18-world-integration.test.js`。下表区分实际接线、定向实测和待办，不能用各席测试替代整轮签收。

| 早波 | 生产路径与本席证据 | 仍需复核 |
|---|---|---|
| A/B/C/E | `SessionFrame.finish` 的一次性票据进入 `UnifiedWorldRuntime.step`，再由 `WorldSystemBinding` 读取世界、角色、时钟、领域与邻域。M 默认定义合并餐食、接触、战斗。两处天气清火共用 `lookupSurface` | 手动暂停和战术暂停不结算，combat_freeze 可结算且不另走时钟。旧 RNG、V10 营养与旧档旅行判定仍保留 |
| D/I | 主入口向 Director 传流送选项。炉火受库存、烟道和权限约束，热源按同域、楼层、视线查询，雨灭火意图下一步执行。室内和包驱动取同一风源 | Worker 默认关，无头和软件渲染不启用。缺微植被等价证据。未带空间域的餐盘按当前队伍所在域采样，跨室异地餐桌仍需显式位置元数据 |
| F/G/H/J/K | 烹饪与餐厅消费传回执和实例，旅行与 NPC 读取投影。现场植物可供荒野观察。两种本地战斗的真实命中只发布一次，遭遇条件只参与查询。族群、动作和穿戴保留已有 FamilyRuntime 与预览入口 | 测到食物耗尽后不再可见，尚未证明两只动物实际争抢成交。骨架注册不等于全库已拆件。主机遭遇条件的统一查询仍有缺口 |
| L | 家具控制器与目录可报告缺失子件，保留静态外壳 | 建筑实建、扫掠与目录路由未全部接通，见下表 |
| M/N/Q | M 只在单人或主机结算，N 只消费提交后的事实。普通端口收成转为端口到角色，多品按行放入 N，保留 M 的原回执。植物独占自己的采集。两个存档切片一起预验后挂载 | 已测真背包、个人任务完成、奖励、授权出售、重复与读档。成交与领奖测试显式提交合法事实，旧商店和旧任务 UI 没有被重写。切勿将已成交的 UI 回调再次转成卖出命令 |
| O/P/S | 展馆能力筛选和 GDR2 布景沿用独立入口。访客和展馆不获主机写口。轻量标题与动态视图分开 | 展馆仅静态复核。重建后核对 42 个天气、108 个隐藏占位、批注、移动端净空和动态视图。源码图大小不能替代包体或帧耗时 |
| R/T | 生产房间构造透传同一 worldId，主机仅从已裁剪同步帧取远端姿态。默认只向已连接成员显示自身，额外可见键须可信策略。访客停放本地切片，只读协商视图，退出后复原 | 已测两端协议序列化、独立访客、重建屏障和释放。尚缺真机断网、换房及跨代迟包的联合试验 |

**使用与回退**。创建会话前可传 `worldPorts.worldSystems=false` 退出新会话接线，`worldPorts.streaming.enabled=true` 仅供显式对照。两开关独立，保留旧档。只把已提交的领域回执交 `worldPorts.onFact`，交易还需纯函数 `worldPorts.worldConsequences.authorizeTrade` 在收件与执行时均批准。外部监听只做观察。查 `worldBinding.lastError`、`lastResult.rejected`、`failedCommitted`、`worldEffectsStatus` 和两份待挂载切片。不得用清账、伪造 sequence 或重新扣款修复重试。无序回执上限默认 16384，长期运行需持续观测。销毁必须撤回回调与同步订阅，解除两份切片、风源和烹饪绑定。

### §5 拒收清单

以下为 T 对合入范围 `cdd9a2b..bb88f7e` 新增具名导出与调用点的静态复查，含脚本、同文件使用和动态加载。五个新增名字在非测试代码只找到声明。已有 HullCollision 的 `SPATIAL_DOMAIN_OVERWORLD` 属基线兼容导出。仅为凑引用而增加 import 不通过。

| 归属与定位 | 观察及最小修复 |
|---|---|
| 18D `src/world/MicroVoxelDioramaBuilder.js:4415,4929,5046–5203`、`src/workers/StreamingPolicy.js:661` | 同步路径消费地表采样、树枝和蕨类锚点，Worker 资格未判装饰需求，挂载直接登记区块且不调用 populateChunk。先把需微植被的块退同步，再验证颜色量化、支持面、碰撞、卸载和重建。未实测 GPU 差值 |
| 18E `src/rules/expansions/SurfaceRules.js:723` | `SURFACE_REACTION_RULES` 仅测试使用。让真实反应索引消费这个排序表，保留优先级和旧查表结果 |
| 18Q `src/world/regions/RegionSubjectKey.js:369` | `validateRegionOperation` 未守住实际写入。接到 `RegionDeltaStore.js:251` 整批预检需新增授权，禁止把稀疏状态塞进 flag |
| 18O `src/dev/showcase/WeatherPreview.js:13` | `supportsWeatherPreview` 未被生产消费。实际创建预览的入口应复用同一判定，保留列表轻载 |
| 18S `src/dev/uiPreviewViews.js:9` 和 `scripts/engineering/lib/world-cost.mjs:1402` | `PREVIEW_VIEWS` 用于真实路由校验，`inspectSourceModules` 用于真实 CLI 源图分析。勿将 HUD 提前引入标题 |
| 18M/J/R `src/app/WorldSystemPorts.js:614–617`、`src/network/HostRaidEncounter.js:42,136–138` | 临时行只取本地 battle 的条件。主机战斗走独立 raid，公开快照只有座次和时间线。增加受限主机只读条件查询供 M 使用，不能广播内部状态或持久化临时行 |
| 18L 相邻入口 `src/world/architecture/BuildingVisual.js:45`、`scripts/engineering/check-asset-routes.mjs:44` | 前者没有传实建件给构件校验，后者用包白名单重算入池。实建后校验并读目录的 inPool，缺探针仍为未验证。两处需新锁 |
| 18I/N `src/app/AtomicWorld.js:336–350`、`src/app/WorldConsequences.js:1007–1035` | 操作方向与收成方向相反，N 拒绝多行。T 已在唯一接线处对调且按行幂等分发，定向测试覆盖。若原席以后统一原生方向，须同时保留直接收成与回放测试 |

**本席门禁**。以下三条退出码均为 0，集成测试 9/9 通过，两项严格检查各扫描 4 个文件，错误与警告均为 0。两个生产读档入口都在恢复切片前核对已存会话键中的种子。已测同世界 ID 错种子被拒、无该切片的旧档可继续。仍需关闭上述阻塞并由主控按[方案 §5](UNIVERSAL_WORLD_FRAMEWORK_PLAN.md)串行留档。原有五项外部异常及素材债务见[后续分流](TURN19_SEED_PLAN.md)。当前不签整轮完成或提速。

```sh
node --test --test-concurrency=1 tests/turn18-world-integration.test.js
node scripts/engineering/check-astra-standards.mjs --strict src/main.js src/app/UnifiedWorldRuntime.js src/app/WorldSystemBinding.js tests/turn18-world-integration.test.js
npm run eng:copy-ip -- --strict src/main.js src/app/UnifiedWorldRuntime.js src/app/WorldSystemBinding.js tests/turn18-world-integration.test.js
```

## Turn 16 接入和签收

基线 `9359ff7`。A–P 是接口和测试归属，已由四条原生子代理工作线完成。A/D/P 负责承重接触、取食与整址签收，B/C/E/F/J 负责步态、胶体和独立复量，G/H/I 负责交互，K–O 负责建筑群。主线程统一接入入口、存档、展台和工程命令。复验从下表开始，无需重派 16 个进程。重型测试与门禁串行运行。

| 范围 | 已接入 | 正式使用前还需什么 |
|---|---|---|
| 动作与展台 | [FittedMotion](../src/core/creature_motion/FittedMotion.js) 在旧驱动、DNA 和克隆中共用相位、实地支撑和关节限角。营地首次需要时从三包描述符选外观，每帧最多替换一个近处演员。展馆按真实第五槽去重，坐卧用可释放的量尺。跑 [实模回归](../tests/turn16-motion.test.js) 和 `eng:pose-sample` | [七件过渡标定](../src/registry/ReviewedMotionFits.js) 仅适用于原骨长与两档原点。新件交 motionFit。族群目录 34 项覆盖 30 族。核心包的 cfam_goblin_elite_hierarchy 缺 createInstance，云端须在解除写锁后修批量 load 并复测。营地仅取外观工厂。实测掌缘、够草、眼睛遮挡及慢放仍须逐件复核 |
| 骑乘、分餐与穿戴 | [联调测试](../tests/turn16-interactions.test.js) 串起坐骑和信任、餐厅和原烹饪库存、穿戴和布片步进。餐桌回执随生活存档，首份扣一盘、末份才归还餐具 | 主机提供 worldPorts.resolveRide 和 worldPorts.dining。只有通过授权的真实鞍位和菜品才用新能力。未提供服务时沿原有目录和单盘流程。两道菜缺份额绑定、披风缺布片，普通熊未授权。联机需另测真实两端和掉线 |
| 巨构 | [ComplexWorld](../src/app/ComplexWorld.js) 经 UnifiedWorldRuntime 更新与读档。已接站址、实格路线、三档分区合批、碰撞租约和主机差量。跑 [小样](../tests/turn16-complex-site.test.js)、[运行回归](../tests/turn16-complex-runtime.test.js) 和 `eng:complex-review` | worldPorts.complexes 默认为空。研究图仅作站址和布局验证，正式挂载需 [Skill 19](voxel_v3_skills/19_COMPLEX_BUILDINGS_AND_PRECINCTS.md) 的同版三档原型、真实接边和整帧实测。批准后由可信会话提供配置。客户端不能自行改房，跨端同步与正式整址实走另验 |

普通收件、CPU 测量和正式签收分别记录。按下方步骤收两批批注与水景。巨构按计划单独送审。未交证据时两个严格命令都应返回非零，保留原始诊断。门禁通过不代表画面已经获批。

### Turn 16 合流实测

- 首轮根目录 `node --test --test-concurrency=3 tests/*.test.js` 通过 1,309/1,309。之后增补营地、缓存、存档、审批与动作复测，最终串行运行 A–P、五套 Turn 16 联调和相关回归共 173/173，另跑 L10-04 与 WP-00-06 共 18/18。两轮有重叠，分别记账。84 个变更脚本、源码和测试通过 Copy/IP 与 Astra 双严格检查。
- `npm run eng:pose-sample` 对 Batch 2 的 16 件各取两档，累计 15,360 帧。按每件声明的必测动作聚合，滑泥史莱姆、C2 野猪、浣熊、棕熊和灰狼通过。棕熊承重前掌最大悬空从 78.9 mm 降到 1 mm 以内，骷髅退蹲从 8.9 mm 降到 1 mm 以内。骷髅坐卧仍缺真实承托面。GOOD 族群野猪保留原驱动，缺接触声明。鞍马两档取食的口鼻残差约 0.15 m，交建模席核对颈长、枢轴与取食姿态，保持当前限角和实地支撑。
- 形体单独判定。黑曜野猪、岩熊掌、枭熊和棕熊至少一档失败，短腿猎犬与环境野猪缺形体证据。岩熊掌 LOD0 连续截面为 253、1、67、127、161 格。复查入口见[第二批清单](review_annotations/batch_20261216_02_review.json)。脚掌边缘、变形观感、多人同步与整址帧耗仍需真机验收。
- `eng:review -- --strict` 的 41 项缺回执。`eng:complex-review -- --strict` 的旅馆 2,884 格、宫城 628 格均缺实格、往返路线、低档和均衡档的整帧实测、视图及回执。两个命令均返回 1。保持研究图未激活，等实建后按同版证据复测。

## Turn 15 收件与审批基线（历史记录，派工与出包按 Turn 17）

基线 `be8a991`，W01–W13、LA01 与 30 族实模已经合入。104 包 2,697 件。当时已交第二批收件、姿态与建筑布局协议、诊断和旧室内修正。引擎接入见上节，CX 样段按独立写锁生产。

1. **收件去重**。运行 `npm run eng:review -- --json` 得到按批次排列的数组。核对原文摘要、索引、批注 ID 和展馆标记。旧 ID 同版回看，变更重核。Batch 1 原 16 条另有 9 个水景样本，Batch 2 新 16 条，含 1 条 GOOD。当前 41 项待签，GOOD 仅留样。按 [H2 对照](TURN15_WORLD_REVIEW.md) 合并 9 项工期，原扫描产物只读。已派、已实现、已审批分开记录。
2. **双线并行**。主控先同步本轮协议与两份布局。Astra 按[工单波次](ASTRA_TURN15_WORKPACKAGES.md)在会话内分派 16 个独立写集，每波最多四席，只导入基线与本席模块，重型全库测试合流后串行运行。A–E 动作先接，F/J 对照，G–I 走权限、餐饮、穿戴。K/O 站址与索引、L 实门连通、M/N 加载与成本、P 审批。另一路工厂按仓库 AGENTS 使用 Neon，三会话各五席，每席一个复杂件，三波连续，独立新模块和旁单，已有文件由主控统一接线。LA02/03 与 H1 的锁不移交。出包记 ZIP 名、件数、字节与 SHA-256，提醒下载后续派无冲突件。
3. **交件与回归**。批次 2 先校准三项 P0，外观局修、基准留样和交互分层可并行。CX 总图先过 `npm run eng:complex`，另交局部首件、两层旅馆和门楼转角，实建与通路验过再复制。房间名与布置语法分开，门心和室内站点分开。多插口用半径、净高和最终实格重查。展架同时测可放空区与整架承接。对照 `tests/turn14-architecture.test.js`、`tests/interior-furnishing.test.js`、`tests/terrain-blending.test.js`、`tests/payload-evidence.test.js` 和 `tests/turn15-contracts.test.js`。
4. **证据目录**。汇总用 `npm run eng:review -- --evidence DIR --strict`，放在 `DIR/<batchId>/`。单批用 `npm run eng:review -- --batch docs/review_annotations/batch_20261216_02 --evidence DIR/batch_20261216_02 --strict`。每批放 current.json、receipts.json、可选 previous.json 与相对路径的构建物、实拍 PNG。字段和签收摘要见[核验器](../scripts/engineering/check-world-review.mjs)与[正反例](../tests/world-review.test.js)。缺证标 unverified，严格命令拒绝放行，普通命令只判档案是否对齐。
5. **动作证据**。每个 requiredChecks 都在 checks 中写 code、seat、目标、局部米制 at、数值 measured 和 status，所有席位均须覆盖。每个 requiredSequences 取对应 action，同一设备与场景，固定该动作机位，LOD0、1 各至少三个不同 timeMs 的真实帧，subjects 含目标，另有同屏对照。交全程慢放给独立审稿人。本人看过才记自检，作者与审核者不同。缺新能力先报待验，保留临时展出。旧照片、旧构建签章和离屏数值不能代替复拍。

**本轮本地复验**。根目录 `node --test --test-concurrency=3 tests/*.test.js` 1,206/1,206 通过，零跳过。自由港 31 栋、34 个房层记录、279 件陈设，阻塞清单为空。26 份契约、104 包、原子声明扫描、工程健康、23 份代码双严检、生产构建与互斥预检通过。构建保留大分块与混合导入提示。16 件双档实建，12 个骨架共采 8,640 姿态。两份巨构布局通过结构校验。上述结果不含 GPU 最终接触、巨构实模通行或帧耗。严格二审因 41 项缺签收返回 1。

## 历史交接

**Turn 11 合流基线为 `2c8f03e`。** [A–J](ASTRA_TURN10_WORKPACKAGES.md) 与 [K–V](ASTRA_TURN10B_WORKPACKAGES.md) 共 22 席、66 个独占文件均已收件。合流使用 `npm run eng:fleet -- --wave all` 检查路径，原来的空路径预检只适合派工前。主控统一提交、发版。Session 2 继续 W04–W13，Session 3 的第二批压缩包须单独收件，未进入本次本地故事统计。

## Turn 14 世界、展馆和剧情合流

验收基线 `17a8a47`。18 席的 54 个交付文件已收齐。合流以各系统的实际入口和跨席回归为准。三批合计 40 席、120 条独占路径，日常跑 `npm run eng:fleet -- --wave all`。下面的实测结果区分正式包、试验场景和离屏检查。

| 工单 | 主线消费与修正 | 交接与复验 |
|---|---|---|
| 13A、B 水景 | [FixtureLayout](../src/core/water/FixtureLayout.js) 在模型实际档位读取池底、池沿和喷口，显式 v2 优先。[驱动](../src/core/asset_runtime/KineticAndWaterDriver.js) 将池、上喷、下浇、厚水帘分别合批。展馆、世界、室内、租用道具和照明样板复用同一路径。实例释放几何，材质由注册表持有 | [三件实物联调](../tests/turn14-integration.test.js)覆盖泉廊、C5 鹰泉、C9 中庭的两档。泉廊下浇按龙头口径收束。旧双层泉仍保留原始失败测量。另六件静态样本交原席辨明干盆、静水、喷口和烘焙水。远距建筑代理只作外壳 |
| 13C、D、M 设施 | [WorldFacilities](../src/app/WorldFacilities.js) 通过室内宿主与 [ExteriorPorts](../src/app/ExteriorPorts.js) 接同一个 AtomicWorld。添柴入槽，点火重测烟道，确认扣料才起火。烟随风从出口排出。控制器核对实建节点，启动与复位均先验扫掠。解挂清掉批次、挂点和姿态 | [双炉与船坞测试](../tests/turn14-facilities.test.js)验堵塞、争用、燃尽、回滚、双端撤权。船坞使用真实构件加测试控制口。正式包目前没有 atomic host，旧件需开烟道、拆烘焙火烟、交实体口和扫掠边界。吊机尚无货物转移 |
| 13E、F、G 植被 | [PlantWorld](../src/app/PlantWorld.js) 按区块和种子布置八种植株，落根和浮叶取实际地表、水位。共用风场，按种类穿行、降速或阻挡。六种有采收来源，分次耐久、再生和回执随端口切片保存 | [植被联调](../tests/turn14-plant-world.test.js)覆盖真实区块、满包、双方争采、离区重载和碰撞撤销。自然林及既有陈列件仍各有用途。复测水岸季节、树龄净空、密集区帧耗 |
| 13R、H、I 地貌 | [WonderWorld](../src/world/wonders/WonderWorld.js) 在保护区与坡度约束下选址，按同一地形场生成区块、水路、碰撞、植被取样和远景。地貌切片存种子、版本、选址与剖面。无切片的旧档沿 v1，新档用 v2。两种读档入口在替换场景前预检 | [实地形测试](../tests/turn14-wonder-world.test.js)的默认种子有海拱一处、雅丹一处、叠瀑两处，另两处被拒，39 处仍用旧路线。跨区双向胶囊取样 412 点。生成受主线程预算约束，另验长途高速移动 |
| 13J、K、L 建筑 | [BuildingVisual](../src/world/architecture/BuildingVisual.js) 让世界与工程探针共用同一构建。按位置种子选 `roomKit`，作者读取 `ctx.layout`，返回 `interiorMeta.variantKey`。核对实建步面、净空、楼梯、房间和贴合，家具也要保留通道。审批比较近远档和换件指纹 | [建筑联调](../tests/turn14-architecture.test.js)覆盖门洞堵塞、换件无变化、塔脚脱开。原十栋基线只查退化。六栋被批注的建筑仍需作者逐栋交变体与证据，正式包尚无 roomKit |
| 13N、O、Q 整线 | [整线编排](../src/domain/quests/storyline/StorylineSchedule.js) 在原 SeedQuest 分配时保留整线名额，按真实终态和时间开放节点。手札只投影已知内容。[现场阅读](../src/app/StorylineReading.js) 校验区域、距离、视线及确认结果。房间同步普通任务，保留各自的个人发现记录、进度和领奖锁。联网暂停个人改编线 | [编排夹具](../tests/turn14-storyline-world.test.js)取正式包任务，在 `road118` 连走 12 件、跨幕冷读档、复读终局，另走早退、婉拒与超时。`road` 的唯一奖励映射冲突会拒绝整线。模拟走位和可控运势只验逻辑。正式整线和现场文字尚待 Session 3 交稿 |
| 13P 复验 | [eng:review](../scripts/engineering/check-world-review.mjs) 对照[原话](review_annotations/batch_20261216_01.json)、[索引](review_annotations/batch_20261216_01_indexed.md)、展馆已派记录与[清单](review_annotations/batch_20261216_01_review.json)。同版保留回看，改文、漏项和冲突重新核查 | 16 条已派，另列 9 个水景样本。25 项都缺签收，普通命令只核对收件，严格模式按缺证拒绝。P0 暂缓相应用途，P1 逐件核对。复用原席写锁，同 ID 不重派 |

### 跨系统复验顺序

1. 两条存档路径统一经 [SessionServices](../src/app/SessionServices.js)。校验地貌与库存、采集回执成对，重进同区复查挂点和批次。主机持有模拟时钟和库存事务。客户端经 [RoomPorts](../src/network/routes/RoomPorts.js) 接收可见投影，地貌摘要冲突停用端口。同一命令版本下按帧序防止旧状态复燃。另测移区、撤权、掉线、房主切换与战术暂停。
2. 持锁工厂先跑 `npm run eng:review -- --json` 对号，建筑交 `npm run eng:architecture -- --entry <id> --strict`。原批次保留原文、视角和时间。新证据按审核清单逐项交实建测量、同场连续帧和独立签收，主控跑 `npm run eng:review -- --evidence <目录> --strict`。离屏检查只用于定位。
3. 展馆检查「水景近看」、剖切、转动、暂停、调档与切换模型。真机补 iPhone 底栏、批注留存、移动端遮挡、透明排序与显存曲线。当前离屏验证使用 ANGLE / SwiftShader，四种水形 × 三档 × 两种剖切配置均可链接，三件双档双机位连续帧可见变化。石材用简化光照，植物另用独立实例场景。
4. Session 3 先走盲读、录用和改编，再交编排。试读稿《晾盐人的工钱》仍待独立选稿。旧档保留原系列进度，已入线存档遇不兼容版本保留待恢复数据，交编排者处理。

### Turn 14 本地验真

2026-12-16 在上述基线的合流工作树运行。下表区分工程回归、实物诊断和人工签收。

| 检查 | 结果与适用范围 |
|---|---|
| 自动测试 | `node --test --test-concurrency=3 tests/*.test.js` 通过 1,176/1,176，含六套 Turn 14 联调 59 项。另跑 L10-04 与 WP-00-06 共 18/18，W8-B6-01 与 W8-B7-05 共 10/10，覆盖四类城镇、自由港九区、17 族出生点、家具及卸载。均无跳过 |
| 工程门禁 | 冻结契约 26/26，101 包 2,663 件，世界卡 262 条。任务 12 包、49 篇手写、12 篇组合，样例脚本 3 节拍 3 结局。`eng:atoms`、`eng:routes`、`eng:fleet -- --wave all` 通过。`eng:health` 静态环及未解析引用均为 0，计入动态引用有 2 个环。改动代码双严检 0 错，Copy/IP 保留 11 条既有提示。两种构建通过，仍有混合导入及大分块提示 |
| 实物复核 | `eng:architecture` 的十栋基线通过，通达与贴合均待验证。另测六栋批注件，炼金高塔声明四层，拍卖行、华服庄、酒楼和船坞声明三层，探针均识别两层。合院缺房间、入口、目标和贴合证据。[拍卖行独立塔脚探针](../tests/turn14-architecture.test.js)在两个点测得近档间隙 0.234375、0.390625 米，远档 0.15625、0.3125 米。原席修复后以相同位置复测，另验从街面步行进入塔体 |
| 放行状态 | `eng:review` 收件通过，新增、改文、遗漏和冲突均为 0。`eng:review -- --strict` 因 25 项缺签收返回 1。离屏 24 张水景与 20 张植被对照图只覆盖渲染检查。手机批注、主游戏连续游玩、真实网络断线与长时帧耗、显存仍待实测 |

## Turn 11 接入与验收边界

| 工作包 | 主线接入 | 必须继续验证的边界 |
|---|---|---|
| K、U | [SessionFrame](../src/app/frame/SessionFrame.js) 在主循环早段推进时钟与调度，位移后一次消费任务和世界票据。[InteriorIntents](../src/app/InteriorIntents.js) 为提示和按键选同一目标，点击重新核对，先退出占位。Shift+V 避开坐骑默认键 | 保留原移动和渲染顺序，联网时本地野外与种子剧情不另行结算。实机复测输入法、重绑及触屏 |
| L、M | [SessionServices](../src/app/SessionServices.js) 让快捷档和标准档共用服务切片，保留未知字段，校验库存与端口版本。房间走 [RoomPorts](../src/network/routes/RoomPorts.js)，按成员、角色、所处区域和可见性裁决，重试只回执一次 | 客端按公开物品 ID 重建附件，端口账户不出主机，新增库存差量仅给操作者。既有普通背包与其他经济命令仍按原同步策略。离房清除历史，进入新房再验真实断线 |
| A、B、C、Q、S | [AtomicWorld](../src/app/AtomicWorld.js) 共用 InventoryService。空架配方只出固定件与端口，展示随库存增减。老柜按容器身份、容量与物品映射单次迁移，核对其他柜子的独有实例，失败时回滚并隔离 | 已声明的宿主不得走旧 API 取货。真实夹具覆盖争最后一件、取下、装备、卸下、放回、离区重载、抽屉未开和坏档。正式包尚无 host 或 item 声明 |
| D、E | 工位与采集走既有事务协调器，单指令生产一批，资源按来源事件去重。座位、休息、乘客与设施共享授权及租约，卸载、战斗和离房释放 | 配方、库存、交易成交、载具控制与可达检查由对应领域提供。柜台入口不会自动成交，缺来源不发物。选物与选配方需宿主 UI |
| G、H、I、J、N | [FamilyCatalog](../src/ai/ecology/FamilyCatalog.js) 绑定卡片和行为，选址复用地形与禁区规则。新营地只抽敌对族，旧营地沿用原身份。日常职责、野生种群和家养关系接入 [WildernessStream](../src/app/WildernessStream.js) 帧与存档，外观按精确元组选型 | 7 敌对、13 野生、10 家养。野生点位和家养名单须由世界提供。30 族行为就绪，22 族有模型参考，正式 creatureFamily 为 0，尚缺 222 个外观组合。不可据此宣称全世界已布满这些生物 |
| O、P | [LiveEncounter](../src/app/LiveEncounter.js) 对确认命中投影条件，回合与实时共用结算，展示失败不重扣生命。[SeedQuestRuntimeAdapter](../src/app/SeedQuestRuntimeAdapter.js) 以已确认的钓鱼、暗记和救鹿事实更新信号窗口，兼容旧事件，恢复失败保留待加载数据 | 条件按选配规则生效。只有接通实际生产者的事实可以成为剧情硬条件，信号本身不发奖 |
| R、V | [ThreeVisualGeometry](../src/core/geometry/ThreeVisualGeometry.js) 给世界、室内、画廊、灯光预览共用缓冲转换，保留各端材质与色域。[SceneAssets](../src/core/asset_runtime/stream/SceneAssets.js) 供任务场景与展示挂件租用原型，实例独立、末个持有者释放，旧区域晚到结果失效 | 城市同步水合仍用独立原型缓存，键包含繁荣度、LOD 和构建种子。画廊原有移动适配与控制器挂钩保留，设备帧时、触屏与四端同机位颜色仍须实测 |
| F、T | 全库几何证据与变更影响计划已接 npm，见下方命令 | 计划只定范围，几何探针只提疑点。共享依赖变化时仍跑全库 |

**接入约定。** 创建会话前提供可信的 `game.worldPorts`。普通素材只能交声明，不能从内容或联机指令注入执行函数。

- `atomic.packs / items / hasItem` 绑定可用包、物品、世界卡与资产。接入方按场景提供 `resolveLegacy / doors / clearSweep / recipe / readSource / commitSource / actorFor / authorize / choose` 等策略。客户端与主机都从本地声明解析模型。单人与房间统一从 `game.atomicWorld.request(actorId,{hostId,portId,verb,args})` 进入，房间请求等主机回执。禁止从 HUD 直接操作转账、抽屉存量或模型节点。
- `wildSites` 提供初始 `{site,roster}`，已存种群优先。用 `wildFacts / domesticActors / wildReachable / animalReachable / canCare` 输入现场事实与授权，用 `onPopulation` 消费决策。外观提供 `familyEntries` 或 `resolveFamily`，缺件由 `onFamilyGap` 留证。配套行为定义、获准模型和可取得来源分别验收。
- [库存与联机集成](../tests/atomic-world-integration.test.js) 和 [帧、生态、战斗与渲染集成](../tests/turn10b-integration.test.js) 是合流最小复现。任一阶段出错先保留失败档、配方、实例 ID 与区域版本，同一主机重放，禁止靠重置库存或删除历史回执消警。

## 谁能写哪里

| 负责人 | 单一写入范围 | 交给下一环 |
|---|---|---|
| 主控与 Astra 合流席 | 共享入口、旧服务接线、存档迁移、主线测试与发版 | 基线版本、接口、写锁、验真日志、收件状态 |
| Astra A–J、K–V | [十席表](engineering/astra_turn10_fleet.json) 与 [十二席表](engineering/astra_turn10b_fleet.json)，各两份模块及一套测试 | 只使用本批基线和自己的文件，禁止依赖两批其他席的新文件 |
| Astra 13A–R | [十八席表](engineering/astra_turn13_fleet.json) 的 54 条独占路径 | 每席只导入已同步基线及本席文件。展馆前端、内容写锁及主控集成入口独立 |
| Session 2 | 已获锁的素材文件与指定 ID。公共入口另指定一人 | 模型、纯数据声明、近远档与交互证据。禁写 AI、账户、剧情和引擎 |
| 生物专场 | 原素材席移交后的指定包，独立对话管理一族的完整交付 | 成体、形态、职阶、地域、装备与动作覆盖表，沿用 Session 2 工艺 |
| 设定编辑与氢模型 | 独占隔离分支中获批的 00/10/20/30 词条，每份文件只由一人合并 | 别名、可见线索、反例、栖地、来源与未接入项。40 层特例由编剧提案、编辑入库 |
| Session 3 | 认领的试读正文、旁单、脚本与任务文件 | 已登记事实、失败路径、可获得性、缺模请求与已核实替代品 |

所有人随工单记录 `base / owner / packId / assetId / writePaths / dependsOn / state / evidence`。按包、路径和共享生成器加锁，包含大小写与 Unicode 归一后的同名路径。一个文件有多件时串行接力，只有主控预先拆出无共享写入的独立模块才可并行。不得并发改 manifest、索引、公共模板或同一个导出文件。冻结契约和 pilot 目录始终排除。代码席和美术席分别排班。

## 素材主线与放行条件

新旧件共用 [18 构件与接入](voxel_v3_skills/18_REUSABLE_COMPONENTS_AND_ASSET_INTAKE.md)。每个合并点由主控生成一份 `eng:routes -- --json`，各席复用目录和单包预览链接，标明正式消费入口及实测状态。目录发现、世界选用、交互权限和实际获取须分别验真。

| 次序 | 任务 | 收件与下一步 |
|---|---|---|
| 在途 | [W04–W13](voxel_v3/SESSION2_FINAL_POLISH_DISPATCH.md)，保留 [LA01](voxel_v3/SESSION2_LARGE_BUILDING_DISPATCH.md) 验收记录 | 沿用原 ID、负责人和检查点。LA01 十栋按十个独立模块执行。原大单在原席内拆成连续小批，逐件验收，禁止用新扫描表覆盖在途工单 |
| 收敛 | W13 合入后，在同一快照复扫全部包，加入 WP-F 几何证据、主线实测和人工复核 | 先处理构建失败、P0 和确认的 P1。可与下阶段同件合修的明确指定唯一负责人和关闭条件，未验通过前隔离该件。单纯疑点留到对应专场。保留误报复现资料，修正检测后复跑 |
| 优先一 | **独立生物专场**，先哥布林、狼、狗，再按 [17 的三列](voxel_v3_skills/17_CREATURE_FAMILIES_AND_VARIANTS.md) 推进其余 27 类 | 每类先查实模与旧档，能复用就增补。Astra 先提供生成、行为、动作选型和可测夹具。先在同一族内验完全部计划变体，再放行该族。无卡或无行为时先做无依赖工单 |
| 优先二 | **Session 2 拆件专波**，用 [16](voxel_v3_skills/16_ATOMIC_ASSETS_AND_INTERACTION_PORTS.md) 先做三架、一柜、一台，再按触达量排货摊、箱柜、桌面、餐具和载具 | 有旧雕刻就提取保留，按需补背面、内腔和挂点。验证人和 NPC 争用、拿空、换货、读档与旧档迁移。并行期间不再开另一个写同包的拆件会话 |
| 优先三 | 新房、店具、公共设施和更多构件 | 单栋先交空壳和分层设计，再交室内布置、可替换货物及动态材料。按 [15](voxel_v3_skills/15_LARGE_BUILDING_DETAIL_AND_REVIEW.md) 一次验齐近中远、四面、夜景、净空和性能。无空位与操作图不做复制模板 |

AI 与交互开发、编辑和审图可提前并行。上述顺序约束批量生产。生物需要的最小穿戴和陈列样板可提前做，避免整条生物线等拆件波。沿用旧版的条目须保留 ID、预算版和存档身份。库存、权限、掉落、刷点、阵营和成长均归主机。建模席与剧情席只交数据。

### 每席上限

[两套排程器共用限制](../scripts/engineering/lib/production-load.mjs)。每个微批最多四个写入席，每席按最复杂一件定上限，不能混批稀释。

| 每席每批 | 可接工作 |
|---|---|
| 1 | 任一建筑或独立大模块、一只生物或一件变体、一套穿戴、家具、车船、机构、骨架、混合材质、交互拆件、P0 或其他复杂件 |
| 2 | 同包普通植被，任一带活动件就改为 1 |
| 4 | 同包简单小物，均无动态和交互、无 P0、单件近档不超过 60,000 顶点。若涉及工艺升级仍按 1 |

上限是派工约束。一个席次只做一个可验收单元，跨多个席次的族群由一名负责人统一收件。同包有锁就把余席转作只读复核、脚本验真或下一批备料。生物同波可由三席分持不同基类，第四席做独立复核。遇同路径只留一名作者。下一微批再把空闲席移到已隔离的变体文件。不能让一人同一批雕完一族。

## 按合并点查历史，避免重复返工

下面是本地 `83bca46` 的实测，**不是云端 W13 后的任务量**。101 包共 2,663 件，双档无构建错误。按每件最高等级计，P0 有 71 件，P1 有 764 件，P2 有 635 件。150 件引擎或数据分流不派体素返修。交互探针提出 262 个疑点，与 P0/P1 重合 135 件，去重 962 件待对照。扫描器按新负载上限推演出的 85 组只反映旧快照与文件锁，不能追加 85 波。详见 [ID 基线](voxel_v3/turn10_debt_83bca46.json)。

- 交互线索可重叠。陈列 63、工位 72、储物用途 19、表面 40、餐饮组合 46、开合 14、货运 16、分屉复核 3。旧资产中能同时读到活动件和容量的有 3 件。尚无正式包声明新协议。缺声明和有名字都不能证明焊死。声明与用途无关也不能消掉原疑点。
- 实体生物候选 303 件，其中 18 件入口同时提供 `motionProfile` 和 `availableActions`。老骨架可能自带动作，需读实际句柄。不要把其余条目直接判为无动画。先做相同物种的旧件归并，再补缺失基类。

| 先复核的真实构件 | 当前证据与保留内容 | 交付验证 |
|---|---|---|
| [双剑雕花架](../src/content/packs/furnishings/hub_social_exhibits_and_life/mastercraftPart1.js#L227) | 托架、两层展品和小瓶画进同一格网。保留支撑和纹饰 | 独立取走两层物件，瓶子按是否可拿确定身份，背面完整 |
| [纹章陈列架](../src/content/packs/cultures/morningstar_harvest_tourney/mastercraftPart1.js#L659) | 柱架、底屉、陈列件共绘 | 取下后穿戴无底座，开屉不带动陈列 |
| [黑铁军械架](../src/content/packs/cultures/ironthorn_frostpass_garrison/mastercraftPart1.js#L813) | 横梁、长位、圆位和双屉共绘 | 五长位与三圆位独立，双屉不串货。实测相邻净空 |

Turn 11 本地快照的几何探针处理 2,663 件，构建错误为 0。按主结论分为拆分复核 191、双档差异 10、活动储物 3、证据不足 58、排除 470、无信号 1,931。与元数据疑点逐 ID 对照，不能相加。此次共享代码变更触发全量计划。

### 在同一干净收件树执行

将 `ACCEPTED_BASE` 设为上次已验的提交 SHA，保存影响计划与实跑结果。

~~~sh
set -eu
export GIT_TERMINAL_PROMPT=0 GIT_OPTIONAL_LOCKS=0 GIT_PAGER=cat
out=$(mktemp -d)
git rev-parse HEAD > "$out/base"
npm run --silent eng:impact -- --base "$ACCEPTED_BASE" --json > "$out/impact.json"
npm run --silent eng:fused -- --all --json > "$out/fused.json"
npm run --silent eng:v3-scan -- --all-v3 --json > "$out/scan.json"
npm run --silent eng:atoms -- --json > "$out/atoms.json"
test "$(git rev-parse HEAD)" = "$(cat "$out/base")"
npm run --silent eng:debt -- --scan "$out/scan.json" --atoms "$out/atoms.json" \
  --previous docs/voxel_v3/turn10_debt_83bca46.json --json > "$out/review.json"
npm run --silent eng:debt -- --scan "$out/scan.json" --atoms "$out/atoms.json" --snapshot > "$out/snapshot.json"
echo "$out"
~~~

后续用上次已验的 `snapshot.json` 作 `--previous`。`entered` 是新进入该级，`left` 包括降级、升级与消警，`missing` 是旧 ID 消失，三者逐项查证。`queue` 中按包和 ID 归并缺陷、信号、写集与席位上限。按 [16 的六种处理结论](voxel_v3_skills/16_ATOMIC_ASSETS_AND_INTERACTION_PORTS.md) 记录证据和接手人。关单需原 ID 双档重测和目检。仅有 P2 可带同件处理，纯手工疑点由审图签收。禁止靠改名、删件、空声明、缩小尺寸或刷色消警。

执行 `eng:debt` 时追加 `--strict` 用于存量清零验收，P0、P1 或带前表比对的缺件都会返回非零。普通报告成功只表示两份清单可核对。人工疑点不会自动阻断，也不会自动获批。构建错误、筛过的报告、分流或 ID 不一致先修输入。按 packId 与资产 ID 附加 WP-F 几何证据，不从置信度直接派重画。

## 词条与剧情不等建模

**继续用氢模型，按缺口定向扩充。** 本次实测 258 张卡，首批 30 类全部绑定行为键，麻雀、驴、猪和鸭已齐。两项任务专模均已入库。新版试读仍以实际收件和校验清单为准。

1. 优先补别名、活动地点、可观察行为、反例、物产、取得事件和替代来源。沿用 `cave_spider`、`wild_boar`、`red_fox`、`brook_fish`、`hound` 等既有卡。新增族群先由 Astra 登记定义，编辑核对 species 键与卡片，再跑世界与行为门禁。避免为颜色、地名或职阶另造物种。
2. Session 3 同步已审设定后，写手按[创作页](SHORT_STORY_CRAFT_SKILL.md)写一篇有完整结局的小说，设定编辑另交词条。独立编辑先读正文，按[选稿页](SHORT_STORY_SELECTION.md)决定是否录用。任务作者只处理录用稿，按[代表路线](world_bible/REGISTRY_AND_SESSION3.md)统计有后果的抉择、挑战和前后影响，字数仅反映阅读量。旧批次收件时逐篇复核，移除缺少行动依据的旧标签即可保留试读。
3. 每个必经条件要能追到已接入的生产者和结果。登记掉落不等于已能拾取，模型有门也不等于可开。未验证的拿取、驯服、掉落或机关只作观察或有替代的支线。真需专模才提任务资产请求，附真实替代品。由编辑审过新增走向，再按获批的改编稿原句入包。以 `eng:world`、`eng:quest-scripts`、`eng:quests` 与请求清单交叉验收。

## 单次全队列与交接

从 Turn 17 起，以下规则覆盖历史波次的席位、监看、续派与分包说明。以 [AGENTS](../AGENTS.md) 与 [Skill 20](voxel_v3_skills/20_LOCAL_ASSET_REVIEW.md) 为准。

1. 各 Gemini Web 会话只向 Neon 一次下发完整队列。提示中写清真实 entry.id、packId、波序、上限、锁、完成条件和失败路径。每个会话自推进，不开启 Watchdog，不轮询，不以提交、发布或外部回复作为换波条件。身份验证触发即停。主控不派发给 Web Hydrogen。
2. 先交首件自验再扩同类，按上表从严减量。每波用 check-asset-delivery.mjs --match 比对已完成整波前缀，漏件、越界或错波立即拦截。回合结束或到限合并为一个 ZIP 与一张下载卡，附 ID、文件清单、字节、SHA-256、未完波和首个阻断。分开提交新模块与路由旁单，保留已有入口由集成席接线。
3. 每次合并点重跑 [实建扫描](../scripts/engineering/inspect-asset-intake.mjs)，用全量真实目录核对写锁后再生成后续队列。新合并的 182 件须重测。历史结果仅与同一 catalogHash 比对。门窗、层间、挂点、承托和明显交互按用途测量，查到缺功能先退回工厂或向 Astra 登记接口。所有生物包括旧包按清单逐件进入本地复审。
4. 主控实建每件双档。本地 Hydrogen 对实际截图与全过程逐项复核，独立审核人签回。自动化、模型原始报告、独立回执任一未通过，均不得交用户目检。普通 eng:review 只验收件，必须另过单次交付严格检查。宿主与物件配套另验 eng:atoms -- --strict。自动化脚本和手工取证顺序见 Skill 20。

## 合流门禁

- 每席只跑其写集、独占测试和两项严格检查。主控复核首批样板、空满、远近、跨区、争用、存读和回放，再按 [A–J 原接口](ASTRA_TURN10_WORKPACKAGES.md) 和 [K–V 交叉验收](ASTRA_TURN10B_WORKPACKAGES.md) 接入。旧档未迁移前保留旧路径，不许双记账。
- 单件跑 `eng:v3-admission -- --entry ID --strict-v3`、`eng:v3-scan -- --entry ID --json`。新交互或生物件另跑 `eng:atoms -- --entry ID --require host`，物品用 `item`，生物用 `family`。大建筑还需 `eng:architecture -- --strict` 与 `--review captures`。普通基线模式不能代替严检。
- 合并点跑 `eng:health`、`eng:fleet -- --wave all`、`eng:routes`、`eng:contracts`、`eng:packs`、`eng:world`、`eng:quest-scripts`、`eng:quests`、`eng:atoms`、`eng:review`，更新任务资产请求报告，检查变更。全体改动和新增代码跑 Copy/IP、Astra `--strict`。运行 `node --test tests/*.test.js` 与经济、库存、联机和新增集成套件，`npm run build`、`npm run build:pages`、`git diff --check`。发版前另验实机帧时与完整同屏。禁止把本地测试当成已发布记录。

### Turn 11 本地验真记录

- 根目录 `node --test --test-concurrency=3 tests/*.test.js` 通过 724/724，无跳过。两套新增集成测试占 15 项。关键 WP 组合通过 117/126，另外 W8-B6-01 的四项真实资产水合回归通过 4/4。L10-04 的五项画廊回归已计入组合。
- 9 项网络测试都在监听 `127.0.0.1` 时收到 `EPERM`。用临时内存传输保留原协议与断言复跑其中 8 项，8/8 通过。该结果只作诊断，真实 WebSocket、四进程断线重连和丢包收敛仍是发布前置复验项。在可监听回环地址的收件机执行下列命令，保留完整日志。
- `eng:contracts` 26/26，`eng:packs` 101 包、2,663 件，`eng:quests` 12 包、49 个创作任务与 12 个组合任务。世界卡、脚本、专模、原子协议、路由、健康度与两批写集检查通过。未解析导入与静态环均为 0，含动态导入的环仍有 2 组。38 份改动或新增的 JS/MJS 双严检无错误或警告。两种构建通过，Vite 仍提示部分压缩后分块超过 1,200 kB。尚未实测移动端画面、长时帧耗与显存回收曲线。

~~~sh
node --test tests/wp/W8-B6-05/*.test.js tests/wp/W8-B7-03/*.test.js \
  tests/wp/W8-B7-09/four-client-dual-realm-hunting-deepwell-e2e.test.js \
  tests/wp/WP-05-08/*.test.js
~~~

<a id="turn-20-review"></a>

## Turn 20 二审签收

**正式签收 Turn 20 在 `bf0a818` 的代码及指定门禁范围，未发现残余 P0。** [20U 原审](#turn-20u) 的暂缓记录保留。本次回看 `d2bb05a` 的接线与六个回修的实际差异，包含区间左端 `001b7f8`。原 19 餐食与区域提交两项故障回放仍按 U 的证据，另发现的空库存单菜 P0 已关闭。这六个补丁未新增具名生产导出，保留 U 的 41/41 消费者登记。

| 复核内容 | 代码依据与结论 |
|---|---|
| A2 单菜 | `858cf63` 在 `src/systems/FishingAndCookingSystem.js:19488–19494` 对已绑定库存且无可信扣除凭据的请求，只要取不到合法扣槽就立即拒绝。普通配方字符串省略命令号也不能在空背包获得效果。已核上桌凭据仍单独核身份。`tests/turn20-meal-commit.test.js` 有拒绝回归，`ada9cd5` 为两处旧生活夹具补真实菜品 |
| I2 主机 | `38fc2ef` 的 `src/network/routes/RoomEffects.js` 验证并送出 tactics、canSee、spatial、isWalkable、getEffective，reset 恢复基准。`src/network/HostAuthoritativeSession.js:4192–4197` 已展开 raidHooks。`src/main.js:12959` 正常活动战役会发起名册登记，缺护照或不支持旧生成版时仍拒绝，不能将异步登记等同于所有入房都已获准 |
| J2 居民 | `bf0a818` 的 `SeedQuestRuntimeAdapter` 转交显式角色绑定与变化通知，`ResidentInteractions`、`LivingNpcEngine` 与 `NpcUtilityPlanner` 依 seed.residents 分流调度和执行。默认规划器识别最多八层包装，保留原记忆与中断上下文，观察异常有回退 |
| O2 决策 | `001b7f8`、`ada9cd5` 和 `bf0a818` 使 `CausalTrace.wrapDecide` 保留只读原函数引用，生态、居民和战斗选择器有可选观察入口。WildernessStream、FamilyRuntime、LiveEncounter 与 HostRaidEncounter 向下传递。主机观察器来源及另一处选目标仍列入下轮 |
| N2 与旧夹具 | `59c257b` 的 `RegionalTradeAndCaravans.onLongRest` 在显式零日且没有正向跨度时不推进。`tests/turn19-living-stand.test.js` 三处改走真实能力协商和锁房，不再用本地 negotiated 冒充房间同意 |

**宿主串行结果**（2026-12-17 16:26 +08:00，`bf0a818`）为 13/13，`FAILS=0`。Turn 20、19、18 分别 192/192、99/99、158/158，无跳过。合同 26/26，健康度 2757 个 JS、0 错误、0 静态环、0 未解析。世界 308 卡含 70 族、31 故事，任务 12 包、49 编写、12 组合、33 奖励。包门禁 105 包 2735 项，启用路由 104 包 2697 项。原子检查 391 宿主、224 物件、337 生物、34 家族模型、0 缺外观，392 个未匹配端口单列。回放自检、原型清单与 `npm run build` 通过。22 个 CX 仅匹配描述，未实建放行。以上采用宿主报告，本次只复核差异、调用与轻量元数据。

**后续 P1 与资产负债**。`src/extensions/life/DiningSessionCoordinator.js:1379` 的旧堆上桌凭据可能与服务生成的 direct 标识不符，结果是已扣餐份被拒，交 21Q。`src/network/HostAuthoritativeSession.js:4194` 传世界 ID 读取函数，`src/network/HostRaidEncounter.js:230–232` 在缺显式帧时可能记录 local。`src/app/SeedSession.js` 到 `src/network/routes/RoomEffects.js` 尚缺选择器上游转交，`src/combat/effects/EncounterConditions.js:1558` 仍直接选目标，交 21G/R/W/AG。宿主所报熊近战退化交 21R。拍卖行标高、层数及钟闸绑定退素材端，详见[方案 §8](TURN21_EVOLUTION_ACTIONS_AND_SUBCLASS_PLAN.md)。不削弱既有测试。

**未验**。根目录全库测试、`build:pages`、两种构建的所有动态依赖、发行旧档逐份对照、连续实机游玩、真实双端满编与物理断网重连、硬件 GPU 和稳定 60 FPS。本结论不包含上述项目、资产视觉签收或部署。

<a id="turn-21"></a>

## Turn 21 个体成长、副职业与涌现动作

本回合只交二审、[方案与矩阵](TURN21_EVOLUTION_ACTIONS_AND_SUBCLASS_PLAN.md)及[精确写锁](engineering/astra_turn21_fleet.json)。实施由宿主按 AGENTS §2 混合模式安排。前四波 10、9、7、6 个本地隔离写席，逐波验差集、验实际调用、合入后再开下一波。第五波仅 AG 单线程 Astra 负责 `src/main.js`、`src/app/UnifiedWorldRuntime.js`、`src/app/WorldSystemBinding.js` 和逐名导出终审。旧轮“四席”限制不适用于本轮，重型门禁仍由宿主串行。

1. 授权命名默认拒绝，进阶、永久进化、临时状态分开验证。射手独立，战略与指挥允许叠加。生活副职业按已确认工序记账，保留战斗子职和旧档。生产消费、回滚、跨区、读档、房间拒绝与角色身份见方案 §2–4、§7、§9。
2. 旧 30 族与扩展 19 族共用方案 §5–6 词典与矩阵。T 先登记行为，AC 验 38 件双档实建与可达外观后才可启包。旧世界抽取池不变。AD 待前波合流后更新 Skill 11、04 两份入口、12 与 17，AE 提供只读诊断。当前未启包、未执行派工。
3. **生物制作闸门**。按 AGENTS §1.1、§1.4 执行，优先于历史本地看图说明。AG 核实词典、矩阵、Skill 与样例前，暂缓 52 件派发及存量 337 件云端核查。放行后按真实 ID、必要骨链、装备挂点、日常与刺激反应、退路逐件交接。素材 Session 离线出图、识图和修复后交单包，本地只作确定性检查。其余暂缓类沿用原闸门。

<a id="turn-21ag"></a>

## Turn 21AG 主入口终审与退回

**暂缓 Turn 21 整轮签收。** 基线 `8edcbec`。前四波 32 席已合入，AG 只接入口、补定向回放并复核消费。存档对野外站点漏检，部分实模在绑定后连基础动作都无法解析，AC 的 38 件中仍有 29 件存在阻断。主入口保持成长默认关，生产拒绝扩展池和跨族冠名。下述通过项只覆盖列明的路径。

### 主入口和回放证据

- `src/app/WorldSystemBinding.js:107–274,519–585` 从本地 `worldPorts.seed.growth` 读开关，借用 `growthPorts`，独立预检成长片及同档世界。先试挂 SeedSession、GrowthRuntime，再替换原绑定。同世界重绑沿用原世界快照，交还下一次世界帧。没有成长增量的旧档省略该片。默认角色表按旧营地可用部位和装备筛选，合法职能等权，T2 起可有战略标签，T3 起指挥另需群体许可，标签各取 0.5，可信本地策略可覆盖。不开角色时不编译、不抽取。
- `src/main.js:4242,4337,6521,13438,13576,19194` 负责建房前拒绝、释放、读档预检、同角色同护照旧经验迁移和后装农耕绑定。名册只读明确匹配的激活护照。默认安全位置取当前地宫房间的 `blocksHostiles`，可由本地安全位置查询提供证明。缺战斗或生产状态不准切换。`WorldSystemBinding.js:626–654,930–963` 绑定生活工序、技能奖励和 HUD。工序回查原提交，只记该次增量。技能奖励只记掌握标志。离场撤订阅、清完成端口并释放自有服务。
- `src/app/UnifiedWorldRuntime.js:127–191,213–262` 在现有交涉内预览「烬鳞」冠名，实名号、用料与许可交给事务核验，二次确认再提交。默认上下文限同域同层、4 米内、交涉在期且脱战。保卫证据只给同营实际参战、敌方获胜且存活者，死亡通知墓碑。沿用原帧和日界。`WorldSystemBinding.js:780,869–890` 接状态投影、已入营的采食反馈、职能和指挥席，保留营地、野外及家养视觉端口。
- 房间按 `reviewRoomAdmission` 先拒绝不兼容本地世界。异世界访问期间保留本地快照并用 AF 的 `park/resume` 停写，房中拒绝重绑。直接用 `src/save/slices/GrowthSlice.js:3190–3206` 的卸载式 park 会销毁仍被营地借用的服务。`WorldSystemBinding.js:289–315` 允许只开 trace 的主机获得观察器。`src/network/HostAuthoritativeSession.js:4194` 的函数由 `src/network/HostRaidEncounter.js:293,469,510` 同步解析并复核世界，不退回。`src/app/LiveEncounter.js:269–280` 的指挥席由绑定提供。
- 本席 [19 条无界面回放](../tests/turn21-growth-integration.test.js) 覆盖同种子反向装载两个区域、关与省略的出生键序及分合帧、跨区休眠与重挂、营火主听与警报、采食胜负及重绑去重、双标签与断臂封弓、熊原近战断言、24 席主机目标和动作各观察一次、重置后旧观察器失效。Q 复现旧汤堆单扣、热菜 UID 保留和空库存拒绝。钓鱼、烹饪、农收、换岗、奖励重放、护照同步、在岗和退休裁缝、访客停写、坏摘要和访问器、冷热读档及重复释放均有断言。
- **隔离边界**。生产入口即便收到借入的批准标志也拒绝未准入族群，旧交涉选项仍在。只在测试的获准目录里验证缺许可、扣料后故障逆序回滚、重试与重放、蜥蜴人跨族后同营第二人不变、猪头人日界暂缓后仅消耗两次保卫和一次采食。临时投影到期不写永久形态。野蛙 `hop` 与家养用例验证消息到达借用的动画句柄和释放边界，实模关节与接触仍须另验。

### 逐席消费核对

以首波父提交 `b110dd5` 对工作树的 JS/MJS 具名导出做语法树差集，再核对调用和结果。按模块及名称计 **28 个新增，运行时 26 个、诊断 2 个，27 种拼写，0 悬空**。W 两层同名入口分别计数。AG 无新增导出。下表的文件简称对应 `src/app/` 下的绑定 `WorldSystemBinding.js`、成长 `GrowthRuntime.js`、服务 `SessionServices.js`、会话 `SeedSession.js` 和 `src/core/creature_motion/CreatureMotionDriver.js` 驱动。无新增的席位列实际改动边界。受开关或准入限制的路径不据此签收素材。

| WP-21 | 新增具名导出及生产落点，或原接口的职责 |
|---|---|
| A | `createRolePolicy` → 绑定 117、206 编译，WildernessStream 1036 交 K 选职能和标签 |
| B | `compileEvolution` → 成长 638、1172 编译默认及注入规则，供交涉与日界选边 |
| C | `creatureVocabulary` → `src/content/packs/phase2Wire.js:733,838,1060` 筛别名与包装，FamilyProfile、驱动、展馆共同判可播性 |
| D | `professionCatalog` → 成长 1487、1574、1618 给进度、名册与居民共用六源工种 |
| E | A4 以实测截面约束口腔关节，标出倒置回调。旧模型腔体仍须逐件验 |
| F | A2 增灯光别名，A6 拒绝帧不花预算、不前移帧号 |
| G | 主机世界来源和 RoomEffects 观察器按房间隔离，目标选择也经观察口 |
| H | 七件扩展 base 修正 14 处上下颌回调次序，腔体准入见 AC |
| I | `expansionLooks` → `src/ai/ecology/FamilyProfile.js:105,334` 与 `families/ExpansionFamilies.js:121` 解析外观。460 可达、378 显式、54 条缺口记录，其中 9 条隐式空专精排除 18 个组合 |
| J | `activityMatrix` → `src/ai/ecology/CampSimulation.js:342`、`families/AnimalBonds.js:49`、FamilyVisuals 72 选活动与退路 |
| K | VariantSpawner 按能力、实装复核抽取与晋阶保留，FamilyProfile/Coverage 共用可达表 |
| L | `sampleSocialPose` → 驱动 2252 合成社交、感知和警报增量 |
| M | `sampleHabitPose` → 驱动 2314 合成习性与接触增量 |
| N | `familyBindings` → `src/app/FamilyRuntime.js:23` 编译默认骨链。MotionVariants 的 `sampleEquipmentPose` → 驱动 2355 合成装备姿态 |
| O | A7 修正覆盖包加载，保留实有动作及变体，缺动作不补假并集 |
| P | `createProfessionProgress` → 成长 1486、1509 接生产与奖励凭据、迁移和恢复 |
| Q | A1 固定餐具导入路径，修复旧堆授权，钓获、烹饪和农获提交后送七字段回执 |
| R | 战术按职能、装备、部位及指挥席过滤，转发目标观察，保留熊自然攻击 |
| S | `createResidentProfessions` → 成长 1617、`src/app/ResidentInteractions.js:369` 查询岗位资格和可见提示 |
| T | `expansionDefinitions` → `src/ai/ecology/FamilyCatalog.js:10,30–32` 分组。 `buildExpansionFamilies` → 同文件 19 构建独立的 19 族目录，旧池不扩 |
| U | 原句柄与克隆合成相对姿态，透传预览量具参数。复合链与接触见退回 |
| V | 按 actor 关联混编驻留、岗位、晋阶及交涉，日界和保卫证据交 AF，公开提示交 AB |
| W | `src/save/slices/GrowthSlice.js` 的 `computeGrowthRulesDigest` → 会话 1030、成长 1212 对规则摘要，`validateGrowthSnapshot` → 会话 1997、成长 3592 验片，`assertSafeGrowthState` → 服务 137、绑定 256 拦危险输入，`createGrowthSlice` → 服务 65 登记，`attachGrowthRuntime` → 服务 170 以别名调用。服务自身的 `attachGrowthRuntime` → 绑定 570、584、920 和 `src/main.js:6521` 试挂、接入及释放 |
| X | `createProfessionRoster` → 成长 1571、1593，绑定 952 交 `src/ui/DiegeticHudController.js:7492,7812` 选择和同步 |
| Y | 展馆按可播放能力过滤，姿态量具需主动开启 |
| Z | `createEvolutionTransaction` → 成长 2471 预览、提交与回滚。 `projectTemporaryForm` → 成长 2941 起以 `projectTemporaryFormCore` 投影，绑定 780 返回有效临时形态 |
| AA | `PopulationVisuals` → `src/app/WildernessStream.js:874` 创建并随站点流送、外观变化和离场管理句柄 |
| AB | FamilyRuntime、FamilyVisuals、AnimalBonds 将混编职责编入场景，按外观和实时能力转发动作 |
| AC | 扩展聚合层归一化建模参数、回收作用域、部分失败逆序释放。双档准入被拒 |
| AD | 两份 04 与 11、12、17 统一词典、49 族矩阵和云端交付证据。当前断链示例待回修 |
| AE | `auditCreatureActions` → `scripts/engineering/check-creature-actions.mjs:778` 执行真实审计。 `formatCreatureActionReport` → 同文件 62 输出只读报告 |
| AF | `createGrowthEvents` → 成长 2746 消费保卫、采食和工序凭证。 `createGrowthRuntime` → 绑定 237 装配，交会话、交涉、日界、名册与存档 |

### 退回原写锁

1. **W2，读档阻断**。`src/save/slices/GrowthSlice.js:1859–1883` 读 `wild.population.data.sites`。`src/app/FamilyRuntime.js:475` 实际多包一层 `wild`，`src/app/WildernessStream.js:3013–3030` 还会合并休眠站点。本席只读探针把同一 actor 放在 A、B 两站，`validateGrowthSnapshot` 对扁平夹具返回 `duplicate_wild_actor`，对生产形状 `wild.population.wild.data.sites` 却返回 `ok:true`。必须用真实序列化形状补跨站、跨营、死亡与休眠双向验证，旧夹具见 `tests/turn21-growth-slice.test.js:290–304`。另由快照原锁处理 `src/save/slices/SessionSnapshots.js:217–227`，后片 prepare 抛错会跳过前面已准备步骤的清理。apply 失败已有回滚。准备阶段不能提前改存量对象。
2. **U2/N2，实模阻断**。以下动作文件均在 `src/core/creature_motion/`。`CreatureMotionDriver.js:1424` 将 legs、hind_legs、arms、ears、wings 的双侧拼接数组整条交给 `CreatureVocabulary.js:643` 检查相邻骨。两种蛙绑定后 hop 报 `broken_chain`。分离左右链与集合语义，参考 `src/dev/MotionPreview.js:13,340`，保留对真实断链的拒绝。AD2 同步修订 `tests/turn21-motion-skill.test.js:812–840` 和 `docs/voxel_v3_skills/11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md` §5，改验关节输出。U2 再核 `CreatureMotionDriver.js:1331` 的 Map 挂点及 2053、2213–2215 非 clip cue 的外层 timeline、targetLocal、surface 回退。AB 的局部补传不能覆盖原句柄。
3. **C2/M2/U2，动作上下文与接触**。`CreatureVocabulary.js:735` 只看绑定伤肢，需合并逐帧 `ctx.brokenParts`。`HabitPose.js:1206,1268` 基准足点与复核使用不同 mainDelta，需用同一空间复验。`FittedMotion.js:408` 默认 1 mm，宿主记录猪头人 startle 偏 9–42 mm、蛙 hop 约 1.6 mm，peck 另有残差。复测标定、接触与限位，不能统一放宽。猪头人 base 的 motionFit 还须供描述符绑定读取。
4. **O2/Y2/AE2 及 X2**。`src/content/packs/phase2Wire.js:1113–1127` 的 12 个非别名包装证明留在私有 WeakMap，预览与审计缺共享的只读证明，继续拒绝无凭据包装。`src/ui/panels/index.js:176–179` 按首本护照兜底，需改为精确匹配和空态保护。AG 已移除主入口的同类兜底。

### 扩展包准入、原型裁决与素材返工

- **AC 拒收有效**。`src/content/packs/manifest.json:2156–2174` 保留 `enabled: false`，绑定把 `expansionPackApproved` 固定为 false。宿主 AC 记录（`c758a9c`，原始报告位置 `scratch/t21_runs/wp21ac_probe_summary.json`）为 39/39 源文件审计通过，460/460 可达外观、920/920 双档建模释放成功，只有 9/38 测量干净。以下为宿主实建结果，缺陷类别重叠，本席未复跑全量。
- **AC2 先裁决核心原型**。`src/core/VoxelV3RigKernel.js:12–16` 的原型、`src/core/creature_motion/FamilyVisuals.js:526,788–791` 的挂点和运动类型要与实际骨链一致。明确 serpentine 与 serpentine_aquatic、floating_ethereal 的专用能力及实时挂点对象契约。不得把陆生固定根当游泳者。扩展目录 `src/content/packs/fauna/creature_families_expansion/` 下 `fam_{fire_elemental,ghost,ice_elemental,harpy}_base.js` 和 `fam_man_eating_plant_{base,elite}.js` 共六件挂载类型冲突。另有冰元素 elite 第五槽缺失、火冰 base 少骨、食人花 base 专招无位移。10 件 elite 以描述数组充当挂点，4 件伪父节点，10 件无颌却声明咬击。
- **素材 Session 按清单返工**。20 件口腔失败，含 ghost、troll、man_eating_plant 的 base 喉部撕裂，暴露数依次 7、28、66。9 件绑定缝隙、6 件摆姿或远档开裂/越限、3 件僵硬折翼，ghost 和 harpy 的 elite 绘制调用分别 39、37。回修后重验 38 件双档、挂装和全部可达组合。清点旧 337 个真实 ID 后，才可另审启包及 `tests/turn21-expansion-ecology.test.js:131`、`tests/turn21-expansion-admission.test.js` 的准入期望。
- **存量与根测试**。在 `src/content/packs/fauna/creature_families_core/`，`b6_p2_slime_mire_gel.js:58–78` 缺 graze，`b6_p2_skeleton_crypt_warden.js:116–122` 缺 attack_charge，O 停止补并集后暴露。另在 `src/content/packs/fauna/`，`b6_p2_c5_thicket_hedgehog.js:308` 与 `b6_p2_cliff_mountain_goat.js:343` 克隆仍用源 joints，前者已有源旋转污染记录。`src/registry/ReviewedMotionFits.js:68` 鹿原点不合。宿主另列 13 件倒置口腔、8 件旧 jointLimits，待 AE 盘点按 ID 交还。保留 `tests/turn16-motion.test.js:58,73,168,231`（168 需先开启量具）、`tests/turn17-motion.test.js:69,201`、`tests/family-visuals.test.js:140,175,282,435` 的差异，熊近战通过不消除 graze 与 foot_FL/paw_FL 差异。`tests/turn14-architecture.test.js:199` 对应 `src/content/packs/buildings_civic/r18_c1_civic_morningstar_stepped_vault_auction_hall.js:217,427` 的楼层标高与子网格位置格式、`civicLandmarks.js:840–841` 三层继承和实建两层冲突。未改旧测试。

### 本席验收与未验项

- AG 按派工表串行执行四份集成测试（本席 19 条及 Turn 20/19/18 三份回归），44/44 通过，失败、取消、跳过、待办均为 0。`check-astra-standards --strict` 与 `check-copy-and-ip --strict` 各扫描 4 文件，错误、警告均为 0。
- 另从 habit-pose、social-pose、motion-composition、family-bindings、family-motion、growth-runtime、evolution-commit 七份 Turn 21 套件定向选跑 18 条，18/18 通过。涵盖 49 族目录对照、手臂、牛驴、蛙、蝙蝠翼、鱼、蜘蛛、浮核、固定根、双档能力、公开手势、授权撤销、死亡与 T4 墓碑。蛙在独立采样器通过，完整绑定后仍有 U2 阻断。该组与 44 条分开统计。
- 宿主独立串行复跑原 `tests/unified-world-integration.test.js`、完整 Turn 21/20/19/18、关联旧套件和全库 `tests/*.test.js`、contracts、health、world、quests、quest-scripts、packs、routes、atoms、回放自检、`check-creature-actions.mjs --inventory --json`、双构建与产物导入解析。前波门禁仅作历史记录。
- 未验完整实机过夜、公开交涉所有手势、49 族逐一实模骨链及远近档切换、抢名和 T4 死亡占位的完整跨区链、物理断网重连、硬件 GPU 帧时及 60 FPS。未发布。
- 启用目录逐件执行[统一接入规范](../specs/assets/WORLD_INTEGRATION.md)。云端交付前识图复验，本地执行确定性门禁。

<a id="turn-21-review"></a>

## Turn 21 二审签收

**在 `4d77ddb6` 正式签收成长引擎、词典、矩阵、制作规范与主入口接线。扩展包和全量素材不签收，整轮发行仍有阻断。** 本节更新 [AG 初审](#turn-21ag) 的工程与派发闸门，保留当时失败证据。成长仍默认关闭，未批准目录不能参与生产出生池或跨族冠名。

### 回修核验

逐份查看 `eb7cfd17..4d77ddb6` 的八个提交和现行调用，核对宿主 `t21_runs/final_gate/summary.txt`、基线与两份动作报告。下表对应实际变化。

| 提交 | 二审结果 |
|---|---|
| `a7552bf1` W2 | `GrowthSlice.js:1786–1940,2064–2068` 按生产 `wild.population.wild.data.sites` 建索引，活跃与休眠合并后查重复、死亡和身份。旧错误扁平夹具、双形、危险键和访问器拒绝。与 FamilyRuntime、WildernessStream 序列化对齐，解除漏检阻断 |
| `753825c0` W2S | `SessionSnapshots.js:139–170,233–252` 在准备失败或应用中断时逆序释放未应用步骤，已启动的另走 rollback。`GrowthSlice.js:3114` 显式提供 abort。清理异常保留原错 |
| `2119dc17` U2 | `CreatureMotionDriver.js:1349–1516,1580,2479,2639` 分离已证双侧组合和线性链，保留断链拒绝，支持 Map/字典，单 cue 借外层参数。`FittedMotion.js:415–457` 仅在支撑失败、允许重落地且躯干未锁时重试移动主骨，保留 1 mm 阈值。两蛙绑定后 hop 阻断解除 |
| `4d77ddb6` AD2 | `tests/turn21-motion-skill.test.js:812–842` 直接验绑定后的进入、保持、退出和实际后腿关节输出，Skill 11 §5 与之同步 |
| `3f483657` M2、`7a8058ec` C2 | `HabitPose.js:1268` 以同一 mainDelta 验接触。`CreatureVocabulary.js:598–657,1876–1881` 安全合并静态与当帧伤肢，非法形状拒绝，不改共享绑定 |
| `b1da9620` X2 | `src/ui/panels/index.js:200–220` 精确激活 ID，未命中清空护照和领取箱，严格模式传向名册。首本回退解除 |
| `b888a4ca` O2 | 新增 `phase2Wire.js:1358` 的 `getProvenLegacyWrappers`，由 `scripts/engineering/lib/creature-actions.mjs` 直接使用，`MotionPreview.js:137,588,1380` 经符号桥用于候选与时序。累计按模块 29 个新增具名出口，沿用 AG 的 28 个，未发现悬空 |

**O2 认可本次行为，桥只作过渡。** 原句柄 WeakMap、animate 一致性和深冻结副本可用，宿主静态盘点未报未证包装。全局符号可被先占或留住旧模块，缺失已登记 ID 时当前比较也不充分。`audit-project.mjs:18–32` 已允许公开入口。WP-22O 改由 `src/content/packs/index.js` 转发同一读口，去掉全局副作用，不把资产登记权下放到通用核心。

### 宿主终验与放行

- 宿主在该 HEAD 串行 8 分 40 秒，19 项中 17 绿。原 unified-world 19、Turn 21/20/19/18 分别 310、192、99、159，合计 779/779，无失败或跳过。契约 26/26，健康无错误、静态环或未解析引用。world、quests、quest-scripts、packs、routes、因果自检、CX 元数据和动作自检均通过。双构建通过。宿主报告 Pages 269 个 JS 无缺失，主产物 Worker 仍带三条未打包相对依赖，转 A15。22/22 CX 匹配只证明描述符。
- 两项退出 1。动作盘点 337 件中 319 静态通过、18 失败，31 错误为 26 处口腔反向、3 件克隆误用源骨和 2 个缺动作。89 警告为 81 个待实建核实的 motionFit 和 8 个旧 jointLimits。atoms 首错 `cfam_skeleton_crypt_warden` 缺 attack_charge，`cfam_slime_mire_gel` 另缺 graze，不能登记全绿。宿主数据不作本席重跑。未验完整根测试、全部实模、实机过夜、物理断网、硬件帧时和发行。
- **解除生物专项派发前置锁。** 允许按冻结 337 快照与 Skill 11 开展核查，优先 18 件返工和另 8 件限位迁移。待派生物按最新 35 件独立核准。只放行宿主核对过的精确 ID 清单，按 [方案 §1.1](TURN22_CORE_ENGINE_CONSOLIDATION_PLAN.md) 和 AGENTS §1 执行。未发单、未代验收。其他五类 Delay 及含大水景或大布料件仍等用户评审双 lab。
- **AC2 继续拒绝启包。** 宿主记录 460/460 组合、920/920 建造释放，原始 38 行中仅 9 行无测量缺陷，29 件有阻断。新设陆地节链与浮核，水生映射不变，实时挂点只收在树对象，描述数组退回，附肢按独立链验证，猪头人足部求解和蛙不可达目标分开处理。素材遵循 [方案 §2](TURN22_CORE_ENGINE_CONSOLIDATION_PLAN.md) 返修，全部复验后另审。`src/content/packs/manifest.json` 保持 `enabled:false`，`expansionPackApproved:false`。

<a id="turn-22"></a>

## Turn 22 底层世界模型与核心引擎收口

[架构裁决、证据与拒收条件](TURN22_CORE_ENGINE_CONSOLIDATION_PLAN.md) 和 [逐席授权表](engineering/astra_turn22_fleet.json) 是实施入口。四波 13、13、10、1 席，宿主隔离 share 承接前 36 席，末波 WP-22AK 为单线程 Astra。写锁全局互斥，逐包人工检查代码和拒绝路径，前波合入才开后波。重型测试、全库门禁、双构建和产物解析由宿主统一串行执行。

- 优先 AC2、点绘色、农场 load、A3、A8、A9 首八包、A12、A13、A14 面部、A15 与 A17。以采收、救济达标、餐效到期、换区与重载的同一组世界事实做交叉验收。
- 禁止放宽冻结契约、越锁修素材、预设独立审批或将预览当作生产准入。A10、A11、A16、A18、双 lab 和宏大主城维持原边界。Turn 23 接续项见方案 §3.3、§5–6。

<a id="turn-22ak"></a>

## Turn 22 WP-22AK 主入口接线与验收边界

**定向验收通过，整轮等待宿主合流复测。** 基于 `e88e5f57`，前 36 席及 B2 采用宿主交接与门禁摘要，本席只核对接口、真实调用和跨席拒绝。AK 没有新增模块具名导出。未提交、未发布。

### 真实入口

- `src/main.js:4487,4764,6548,6636,6753` 的 Wave8 与 Tier0 借用原 RegionDeltaStore，显式 worldId、domainId、floorId，默认地表 0 层，requireRegionPort 为 true。同世重绑保留已提交片，入房暂停单机写入，跨世及退出解除绑定。getWave8RuntimeSummary 读真实战役和停写原因。无可信订阅不发起战争。
- `src/app/WorldSystemBinding.js:268,547,721` 在拆旧会话前预检战线形状和身份，临时准备后 abort。只允许本地 `worldPorts.warfront.subscribe(dispatch) → off`，接 start、advance、contribute 三种已核实事件。事件携带 worldId、domainId、floorId、sessionId、campaignId、commandId、gameDay，按类型附 regionId、campaignKind 或 supplyKind、quantity。身份取本地会话，拒客户端代填、跨层、旧闭包、异载重放、无撤订能力和房间写入。贡献代表上游已经核实的救济，入口没有第二次扣库存，奖励请求不代表已发奖。冷恢复缺区域连续性证据时只读。
- `WorldSystemBinding.js:848,903,915` 只收已归属收益的原生 port → actor 方向。单机用 cooking.getMealProjection，显式传本帧状态与权威，房间只读房间状态，无旅行加成返回 false。`src/main.js:8756,8778,10769,12116,12278` 串起加入、进食、战斗、宴会、读档、过期和长休。酒馆只在真实付费成功后记一份，沿公会计时器保存。营地煮锅本身不证明已进食。旧镜像仅在无烹饪片、无消费证据的本地旧档可借旧资格，不按配方重造效果。
- `WorldSystemBinding.js:74` 仅显式流送且浏览器可用 Worker 时借工厂，保留既有注入选择、无头和软件渲染回退。`src/app/UnifiedWorldRuntime.js:45,344` 默认没有站址，只有全部为 courtyard_hotel 或 palace_precinct 的显式试点批次请求实建，仍需原独立审核。混合批次不扩大授权。avatarExpressions 显式开启才允许无穿戴创建视角。扩展包 enabled 与 expansionPackApproved 继续为 false。

### 新增具名导出与生产去向

以下按前三波交接记录与 AK 补接列出，运行期 21 个新增定义、1 个只读转发，工程侧 8 个。未发现仅有测试引用的待接出口。调用成立不等于所有资产和设备均通过。

| 来源 | 名称 | 消费位置与结果 |
|---|---|---|
| G、F | createWebChunkWorker、classifyChunkForDispatch | WorldSystemBinding.directorWorldOptions 按需创建，MicroVoxelDioramaBuilder 做实际下发前末检 |
| H、Q | createWarfrontRegionPort | main._bindWarfrontDirector 将共享区域口注入战线 |
| Q | validateWarfrontRegionPort、prepareWarfrontMutation、captureWarfrontState、prepareWarfrontStateRestore、reconcileWarfrontAnchors | WarfrontAndCalamityDirector 校验、变更、保存、恢复、续写 |
| AI | assertSafeWarfrontState、createWarfrontSlice、attachWarfrontDirector | SessionServices 注册切片，WorldSystemBinding 预检与暂停，main 重绑及释放 |
| I、R | projectMealEffects | DiningSessionCoordinator.getMealProjection、WorldSystemBinding 和 main 的付费餐投影 |
| M、S | createExpressionBinding、buildExpressionPreview、hasLiveExpressionAdapter | PlayerPerspective、ExpressionPreview 与展馆真实预览路由，既有 42 天气加 17 表情 |
| B、N | readSocketBindings、resolveAppendages | BodyBindings 和 CreatureMotionDriver 读实时挂点与独立链，FamilyVisuals 读挂点，MotionPreview 与动作审计读附肢 |
| O | getProvenLegacyWrappers（转发） | packs/index.js 只读出口供 MotionPreview 与动作审计，已撤全局符号桥 |
| Y、AB、AC、AE | clearCompiledMidTierGearCache、clearCompiledCollectibleCache、clearMonsterForgedGearSculptCache、clearCompiledArtisanCache | 各自包 index.js 的 dispose 清理 |
| J | PACK_IMPORTS_SCHEMA_VERSION、PACK_IMPORTS_PROBE_SENTINEL、computePackSourceSummary、computeEntryInputDigest、probePackImportsInProcess、inspectPackImports、formatPackImportsReport | check-pack-imports.mjs 的隔离计量与报告 |
| AJ | checkWorkerImports | inspect-world-cost.mjs 产物依赖检查 |

### 实测、真实失败与回派

1. 宿主交接。第一波 264/264，第二波 Turn 22 为 189/189、动作 66/66，B2 保留真实蝙蝠别名。第三波门禁 18/18，Turn 22 为 262/262，动作规范 6/6，扩展拒绝检查 8/8，巨构库 8/8，成长 29/29，装载与预览 14/14。九包冷测三阶段均零且 metrics 有效，原 308 次导入和 23 次加载构网清零。contracts 26/26、packs 105 包 2735 条 2654 文件、health 3325 文件无错误、静态环或缺引用。均为 AK 前结果。
2. AK 首轮 50/51，`tests/turn20-seed-npc-integration.test.js:161` 复现已提交宴会误依赖 HUD 镜像发奖。去掉镜像门槛，保留成功且非重放限定。只同步 Turn 18 的两处无效果返回和一处收益方向断言。追加真实 Wave8 换世界回归时，首次误把一批操作的修订增量写死为 1，已改验新世界从 0 起步且共享存储修订与实发补丁终点一致。最终按授权五文件定向串行联跑 52/52，失败、跳过、取消均 0；两项 strict 各 5 文件，0 错、0 警告。新测试覆盖两行采收、商人抢写后过期拒绝、达标一次、相同回执、补帧、冷档停写、后续切片失败回滚、跨世界撤订、过期餐效、酒馆单次扣款、浏览器工厂与旧 RNG。试点用准备接口探针，没有实建整址。
3. **已见真实缺口。** 补帧顶层仍携贡献者 passportId，公开 payload 无护照且整帧未见 claimKey 或私有日志。`src/world/regions/RegionDeltaStore.js:562,576,1464,1509`、`src/domain/worldevents/WarfrontTransaction.js:2701` 退 23C/V，未闭环前禁止在线战线写。V 同收 `src/save/slices/WarfrontSlice.js:809` 私读 _regions 与 `WarfrontTransaction.js:813` 空 expected 误拒。
4. **相邻回派。** 23G 接 `src/core/creature_motion/BodyBindings.js:49–56,416–433,2906` 两种新原型默认动作和 `tests/turn21-motion-composition.test.js:281,536,1053,1199` 四处过时夹具。23H 接 `tests/turn20-meal-commit.test.js:717–740` 与 `tests/turn21-life-receipts.test.js:717–731` 空容器旧预期。23J 核 `src/app/PlayerPerspective.js:341` 无穿戴第三人称可见性。六处旧断言按宿主交接登记，未在 AK 改动或宣称已绿。
5. **延期与未验。** `src/world/complex/PrototypeLibrary.js:2653` 在 X 法向使用 spanM[0] 与 Z 求交，和同目录 BoundaryPairs.js:55 的 Y/Z 排列不符；留给后续 CX 锁，禁据此放行整址。宿主另跑 AK 后原 unified-world、Turn 18–22 及根测试、全库工程门禁、动作盘点与 atoms 旧失败差集、双构建、两份产物 Worker 引用检查、真浏览器 Worker 收发释放和冷加载复量。实机完整游玩、硬件帧时、物理断网和长期恢复均未验。

<a id="turn-23"></a>

## Turn 23 The Seed 主循环与房主世界

[详细实现与拒收条件](TURN23_WORLD_MODEL_PLAN.md) 和 [53 席逐文件授权表](engineering/astra_turn23_fleet.json) 是唯一派工入口。六波 18、16、13、3、2、1，宿主隔离 share 按依赖执行前 52 席，不限四席，前波核验合入后再开下一波。末席 BA 单线程接线，按门禁、导出与阻塞摘要验收。优先主循环、房间居民及招募、战斗 UI、长时恢复、本机对话许可，另接 A9 剩余 21 包、气象底座、适用的实时预览、区域隐私与性能证据。

**建筑精度与冻结。** 宿主查明 p3b 140、p4s2 140、p5b 5 共 285 栋切换了展馆覆盖，旧 laXX 仍在。前两批从 0.0625 米降到多为 0.08 至 0.10 米，个别 0.125 米，抽样顶点减少 71% 至 83%，浮雕与 paint 肌理有丢失。后续必须在原精雕上增量修改或证明精度、纹理和细节不退化。23AX 只做通用入库检查，是否撤回覆盖等用户确认。本轮不排建筑返工、主城或 CX 整址。两座 lab 未拍板，真水不选型，五类 Delay 按最新 134、42、218、287、41 共 722 件及大水景大布料仍冻结。扩展包 29/38 仍阻断，禁止启包。

<a id="v070-visual-gates"></a>

## v0.7.0 Visual & Engineering Closure Gates (`WP-070-V`)

`v0.7.0` 在 `SeedWorldMain` 完成单一不可变 `SiteRevision` 闭环（`solve_capital_site_v7` -> `prepare_visual_site` -> `mount_visual_site`）、实时/拍图统一流式就绪等待（`request_visual_focus` / `pump_visual_work` / `has_pending_visual_work` / `get_visual_readiness`）、旧固定矩形海面平面退役（`HarborChannelWater` / `OuterSeaHorizonWater` -> `WaterfrontShorelineV7` + `retired_legacy_records[]`）、实机风格切换（`apply_visual_style_preset("A"|"B"|"C")` 联动 `SeedLightingFrame` 与 `SeedGroundMaterialBinding`）、锁定原始 `H1/H2/H3/Market` 基准机位与阈值，以及诚实收据门禁。

### 1. 自动化无头门禁（Agent 执行强制 `--headless`，零桌面弹窗）

```bash
# 1. 资源导入预检
godot --headless --path godot --import --quit

# 2. v0.7.0 主入口闭环集成门禁（统一 SiteRevision、混合修订拒收、静止机位流式收敛、A/B/C 风格切换、4 项消融、旧港面退役、F2/F5-F9、0 泄漏）
godot --headless --path godot --script res://tests/headless_v07_integration.gd

# 3. v0.7.0 诚实几何与构图验收（H1/H2/H3/Market 双证探针 + Horizon P95 <= 2.0 px + 零简化代理 + 诚实标注 native_visual_pending）
godot --headless --path godot --script res://tests/headless_v07_visual_acceptance.gd

# 4. v0.6 / 桌面实玩 / WP-AC30 角色 v2 回归门禁
godot --headless --path godot --script res://tests/headless_v06_integration.gd
godot --headless --path godot --script res://tests/live_desktop_playable_e2e.gd
godot --headless --path godot --script res://tests/character_world_integration_v2.gd

# 5. 诚实视觉与性能收据门禁（严禁将 headless Dummy 或 WebGL 伪装成原生 Forward+ GPU / 60 FPS 签收）
node scripts/engineering/check-v07-visual-receipts.mjs --self-check
node scripts/engineering/check-v07-visual-receipts.mjs --json
```

### 2. 原生 Forward+ GPU 实机巡游采证（仅限用户本人手动运行桌面窗口）

自动化无头门禁仅可签收 `passed_geometry_and_runtime`；`native_gpu_visual_pending`（`H1/H2/H3/Market/Overview/Walkthrough` 与 `A/B/C` 实机观感）及 `native_gpu_perf_pending`（RTX 3060 / Apple M5 Pro 1080p High 真实 GPU 60 FPS `<= 16.67 ms`）必须由用户在真实 Forward+ GPU 桌面窗口执行以下命令采证后，再运行 `check-v07-visual-receipts.mjs --require-native-gpu` 验收：

```bash
# 运行完整 v0.7.0 原生 Forward+ GPU 视觉巡游（按 visual_tour_v07.json 采集 post-draw PNG + 完整收据）
./scripts/run-desktop.sh -- --visual-tour=v07

# 指定输出目录并在完成后自动退出（便于 CI / 本机归档收据）
./scripts/run-desktop.sh -- --visual-tour=v07 --visual-tour-out=user://visual_tours/v07 --visual-tour-quit

# 采证完成后执行严格收据门禁
node scripts/engineering/check-v07-visual-receipts.mjs --receipts-dir <tour_output_dir> --require-native-gpu
```

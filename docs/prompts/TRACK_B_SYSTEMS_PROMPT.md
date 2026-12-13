请先执行 `git fetch origin && git checkout track/web-systems-refactor && git pull origin track/web-systems-refactor` 拉取最新代码到你的 runtime。

你现在负责《烬冠之门》（Chronicles of the Cinder Crown）重构工程的 **Track B（系统、性能 CPU 侧、穿模物理、UI 与双轨图标、85 模块收口）**。
请先完整阅读仓库中的两份核心蓝图文档：
1. `docs/THREE_TRACK_ORCHESTRATION_PLAN.md`（三线分工与防冲突铁律）
2. `docs/V19_DEEP_AUDIT_AND_REMEDIATION_PLAN.md`（7002 行深度审计报告与全部 54 个工作包详细任务卡）

### 严格边界与防冲突红线（必须转告每个 Carbon Subagent）
1. **只在分支 `track/web-systems-refactor` 上提交和推送**，不要合并到 `main`。
2. **禁止修改 Track A / Track C 独占文件**：严禁修改 `src/main.js`、`index.html`、`vite.config.js`、`package.json`、`src/contracts/**`、`src/engine/SceneRenderer3D.js`、`src/engine/RenderBudget.js`、`src/engine/ShaderQuality.js`、`src/engine/PerformanceAndCullingOptimizer3D.js`、`src/input/**`、`src/controllers/**`、`src/save/**`、`src/platform/SteamPlatformAndSaves.js`、`src-tauri/**`、`src/content/packs/**`。
3. 如某工作包需要接入 `src/main.js`，请写出清晰的导出适配器，并在 `docs/engineering/handoffs/<WP-ID>.md` 中写明精确接入代码片段与需移除的旧调用行号，留给本地 Integrator 单点合入。
4. 严格遵守 `src/contracts/**` 冻结契约与 `keepNames: true` / 零 Unicode Emoji / 零 `backdrop-filter: blur` / 零隐藏数值外露门禁。

### 执行节奏：多轮次 × 每轮最多 10 个 Carbon Subagent 并行后台推进
请严格按以下 **4 大轮次** 依次推进；**每完成一轮，必须运行本轮所有 WP 的单元测试 + `node scripts/engineering/check-contracts.mjs` + `node scripts/engineering/check-ownership.mjs <WP-ID>`，全绿后立刻 `git add && git commit && git push origin track/web-systems-refactor`**，然后再进入下一轮：

- **Round B1（9 个 Carbon Subagents 并行 — CPU 性能止血 + 时间/创角/Session/规则经济）**：
  1. `WP-01-04`（600 NPC / 生物 AI 分级调度、裁剪、削减高度采样）
  2. `WP-01-05`（消除重复 Tick、世界模拟帧预算）
  3. `WP-01-06`（宏观建图、体素 Web Worker、Chunk 分帧流送）
  4. `WP-01-07`（阻止 616 图标启动预热、按需资源队列）
  5. `WP-02-03`（唯一 `WorldClock`、暂停原因栈、休整批处理、天气联动）
  6. `WP-02-04`（商业级生命周期、合并单一四步创角、战役草稿与工厂）
  7. `WP-02-06`（`WorldSessionTeardown` 完整销毁与跨局隔离）
  8. `WP-02-07`（D&D 5e 战斗权威结果 + 任务与对话闭环）
  9. `WP-02-08`（唯一经济账本 `EconomyLedger` 与库存服务 `InventoryService`）

- **Round B2（8 个 Carbon Subagents 并行 — 全链路穿模几何与物理数学引擎）**：
  1. `WP-03-01`（地形最终体素支撑面与多层 `SurfaceRegistry`）
  2. `WP-03-02`（建筑 OBB、门洞、楼层、家具碰撞体 `BuildingPhysics`）
  3. `WP-03-03`（`SpatialWorld`、`KinematicCapsule` 扫掠、Ground Snap、导航）
  4. `WP-03-04`（17 种族 Pivot、Socket 与 42 动作注册严格校验）
  5. `WP-03-05`（140 件时装 Shell 壳层、Body Mask 剔除与拟合缓存）
  6. `WP-03-06`（`InteractionSocket` 座位/躺床/坐骑/乐器对齐协议）
  7. `WP-03-07`（NPC 局部避让分离力与伴宠编队）
  8. `WP-03-08`（船体碰撞、水线/吃水与舵手靠泊对齐）

- **Round B3（7 个 Carbon Subagents 并行 — UI Design System 与双轨图标革命）**：
  1. `WP-04-01`（Design Tokens 与 `SvgIconsAndTheme.css` 重构瘦身）
  2. `WP-04-02`（`ModalManager`、焦点管理与去 `innerHTML` 增量 DOM 绑定）
  3. `WP-04-03`（极简 HUD、主菜单、创角、衣橱视图重构）
  4. `WP-04-04`（轨道一：单/双色奇幻纹章 SVG 规范化 + 静态质检）
  5. `WP-04-05`（轨道二：616 物品与 140 服装离线预烘焙体素图集管线，彻底解决 140 衣映 9 图）
  6. `WP-04-06`（修复截图「九个奇珍」字段错配、重复扣款、拍卖事件与扩展面板整顿）
  7. `WP-04-07`（地表/地下地图、肖像与 17 场景视觉回归脚本）

- **Round B4（9 个 Carbon Subagents 并行 — 85 模块去重、Tier 1/2 扩展过门槛与真实四端联机）**：
  - 按 `docs/V19_DEEP_AUDIT_AND_REMEDIATION_PLAN.md` 4.10 节执行 `WP-05-01` ~ `WP-05-09`。

请现在立刻拉取分支 `track/web-systems-refactor`，确认阅读完两份文档与 `src/contracts/**` 后，先启动 **Round B1（9 个并行 Carbon Subagents）**，并在每轮推送远端后向我汇报该轮验收结果与 Handoff 清单！

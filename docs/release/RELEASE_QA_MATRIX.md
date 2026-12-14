# 烬冠之门 V20 正式发行 QA 与全量回归矩阵报告 (WP-05-09)

- **契约版本**: `contractVersion = 1`
- **生成时间 (UTC)**: `2026-12-14T02:45:06.413Z`
- **执行宿主**: `linux-x64` (`6.12.105+`, Node `v18.20.4`, CPU `Intel(R) Xeon(R) Platinum 8481C`)
- **GPU 硬件计时实测**: `gpuMeasured = false`（当前无硬件 WebGL2 `EXT_disjoint_timer_query_webgl2` 会话，严禁伪造 GPU 帧耗时）
- **当前发行放行结论**: `BLOCKED_PENDING_HARDWARE_GATES`（可执行项 `7` 项通过，`0` 项失败，`2` 项因缺实机宿主环境诚实阻断待签收）

## 1. 九大正式验证维度总表

| 验证环境 / 维度 | 状态 | 度量口径 | 实测摘要与阻断说明 |
|---|---|---|---|
| Chrome / Chromium | `PASS` | CPU实测 (gpuMeasured=false) | 静态模块图(215文件0未解析0静态环)、19项契约锁、140服饰唯一图集、核心可玩旅程与CPU分位数(P95=0.0055ms)全部通过；实机WebGL2硬件GPU计时诚实标注 gpuMeasured=false。 |
| Safari | `BLOCKED` | CPU实测 (gpuMeasured=false) | 当前执行宿主为 linux-x64 (6.12.105+)，无 macOS Safari 浏览器与 Apple WebGL2 图形栈，严禁伪造 PASS，已诚实标记为 BLOCKED 并列入实机放行阻断项。 |
| macOS WKWebView | `BLOCKED` | CPU实测 (gpuMeasured=false) | 当前执行宿主为 linux-x64 (6.12.105+)，缺少 macOS Apple WKWebView 宿主、Rust cargo/rustc 工具链，无法构建并启动原生 Tauri WKWebView 应用包，严禁伪造 PASS，已诚实标记为 BLOCKED。 |
| 1280x800 | `PASS` | CPU实测 (gpuMeasured=false) | 1280x800与1.25x缩放共34/34视觉基线通过，四步创角0底部裁切0竖排挤压，FocusManager焦点环与LIFO焦点恢复通过，探索覆盖率8.4% (<=15%)。 |
| 1440x900 Retina | `PASS` | CPU实测 (gpuMeasured=false) | 1440x900及DPR=2 Retina(2880x1800)共34/34视觉基线通过，3600帧基准CPU P95=0.0591ms，探索覆盖率6.71% (<=15%)。 |
| 1920x1080 | `PASS` | CPU实测 (gpuMeasured=false) | 1920x1080标准桌面17/17视觉基线通过，9模式互斥HUD零重叠，探索覆盖率4.19% (<=15%)，战斗覆盖率10.08% (<=25%)。 |
| 历史存档 (V1-V19) | `PASS` | CPU实测 (gpuMeasured=false) | V1-V19共10/10正向迁移水合样本(含0金币/空背包/0HP/双键冲突备份/八岛四船语义映射)及4/4坏档与V99未来版本只读拒绝全部通过。 |
| 联机 (四端与断线恢复) | `PASS` | CPU实测 (gpuMeasured=false) | 真实四端同步与断线重连测试（100ms 延迟 / 2% 丢包）及状态反伪造契约全部实测通过。 |
| 长稳运行 (60分钟混合游玩) | `PASS` | CPU实测 (gpuMeasured=false) | 连续完成60分钟等效混合游玩(6轮开局/探索/对话/任务/战斗/交易/长休/存档切换/返回标题)，测量3600帧(P50=0.0032ms, P95=0.0055ms, P99=0.0142ms)，销毁后总泄漏句柄严格为0。 |

## 2. 60 分钟等效混合游玩长稳仿真 (Soak Test) 与性能分位数

- **等效混合游玩时长**: `60 分钟`（游戏内世界推进 `108 小时`，连续完成 `6` 轮完整开局至销毁闭环）
- **采样帧数**: 预热 `120` 帧 + 正式测量 `3600` 帧
- **标题页后台世界仿真 Tick**: `0`（严格等于 `0`）
- **CPU 单步帧工作耗时分位数**:
  - `P50`: `0.0032 ms`
  - `P95`: `0.0055 ms`（预算上限 `<= 16.7 ms`）
  - `P99`: `0.0142 ms`（预算上限 `<= 25.0 ms`）
  - `Max`: `0.8473 ms`
- **V8 堆内存轨迹**:
  - 初始堆内存: `61.657 MiB`
  - 峰值堆内存: `65.334 MiB`（预算上限 `<= 384 MiB`）
  - 销毁收尾堆内存: `65.334 MiB`（净增量 `3.677 MiB`）
- **14 步销毁后句柄与监听器泄漏统计**:
  - 总泄漏句柄数: `0`（定时器 `0` / DOM 监听 `0` / 事件订阅 `0` / 命令处理器 `0` / 场景节点 `0`）

## 3. V1-V19 历史存档迁移保真与坏档只读拒绝比较表

### 3.1 正向迁移水合样本 (`10/10` 通过)

| 样本 ID | 版本迁移 | 金币 (GP) | 背包条目数 | 身世 ID | 恢复生命值 | 结果 |
|---|---|---:|---:|---|---:|---|
| `v1_early_prototype` | V1 -> V20 | 45 GP | 2 | `origin_border_hunter` | 11 | `PASS` |
| `v4_early_guild_era` | V4 -> V20 | 130 GP | 3 | `origin_smith_apprentice` | 21 | `PASS` |
| `v7_classic_slot_save_with_unknown_ext` | V7 -> V20 | 275 GP | 2 | `origin_fallen_scholar` | 24 | `PASS` |
| `v10_runeforge_and_trade` | V10 -> V20 | 512 GP | 2 | `origin_caravan_clerk` | 33 | `PASS` |
| `v13_smithing_and_codex` | V13 -> V20 | 198 GP | 1 | `origin_smith_apprentice` | 44 | `PASS` |
| `v16_labyrinth_and_homestead` | V16 -> V20 | 340 GP | 2 | `origin_wandering_herbalist` | 41 | `PASS` |
| `v18_weather_and_factions` | V18 -> V20 | 610 GP | 2 | `origin_woodland_scout` | 52 | `PASS` |
| `v19_full_eight_domains` | V19 -> V20 | 890 GP | 2 | `origin_south_sea_sailor` | 59 | `PASS` |
| `v19_divergence_conflict_pair` | V19 -> V20 | 160 GP | 1 | `origin_border_hunter` | 28 | `PASS` |
| `v19_legitimate_zero_and_empty_state` | V19 -> V20 | 0 GP | 0 | `origin_street_urchin` | 0 | `PASS` |

### 3.2 损坏/篡改/未来版本只读拒绝样本 (`4/4` 通过)

| 样本 ID | 预期错误码 | 实测错误码 | 只读零污染 | 结果 |
|---|---|---|---|---|
| `corrupted_truncated_json` | `CORRUPTED_JSON` | `CORRUPTED_JSON` | 是 | `PASS` |
| `tampered_checksum_envelope` | `CHECKSUM_MISMATCH` | `CHECKSUM_MISMATCH` | 是 | `PASS` |
| `future_schema_v99` | `FUTURE_SCHEMA_VERSION` | `FUTURE_SCHEMA_VERSION` | 是 | `PASS` |
| `unsupported_schema_v0` | `UNSUPPORTED_SAVE_VERSION` | `UNSUPPORTED_SAVE_VERSION` | 是 | `PASS` |

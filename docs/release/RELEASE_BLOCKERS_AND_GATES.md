# 烬冠之门 V20 发行阻断清单与 I5 串行特性激活门控 (WP-05-09)

## 1. 上线前硬件与实机必测阻断清单 (`releaseBlockers`)

依据蓝图 4.10 `WP-05-09` 与 4.11.2 最终发行门禁铁律，任何缺少目标宿主或硬件环境的测试维度严禁伪造为 `PASS`。在以下阻断项于真实硬件签收清零前，最终发行状态保持为 `BLOCKED_PENDING_HARDWARE_GATES`：

### 1. `safari` (BLOCKED - `MISSING_MACOS_SAFARI_HOST`)
- **阻断原因**: 当前执行宿主为 linux-x64 (6.12.105+)，无 macOS Safari 浏览器与 Apple WebGL2 图形栈，严禁伪造 PASS，已诚实标记为 BLOCKED 并列入实机放行阻断项。
- **正式签收复核步骤**:
  - [ ] 在真实 macOS 14+ Safari 17/18 打开正式构建包，确认 WebGL2 上下文、阴影贴图与 140 款服饰图集零着色器编译警告。
  - [ ] 在四步创角向导测试中文拼音 IME 输入（compositionstart/compositionend），确认快捷键在组词期间零误触抢占。
  - [ ] 核验中文字体栈（衬线标题与等宽数值 tabular-nums）在 Safari 字体渲染下无基线偏移或单字竖排折行。
  - [ ] 验证 Safari IndexedDB / localStorage 存档原子写入、SHA-256/CRC32 读回校验与无痕模式配额不足时的优雅错误横幅。
  - [ ] 验证首次用户手势解锁 WebAudio 音景总线及切换标签页（visibilitychange）时的音频暂停与恢复。
  - [ ] 在 1440x900 Retina 视口下运行内置 FrameProbe 3600 帧采样，确认稳定 60 FPS 且 P95 <= 16.7ms。

### 2. `macos_wkwebview` (BLOCKED - `MISSING_APPLE_WKWEBVIEW_TAURI_HOST`)
- **阻断原因**: 当前执行宿主为 linux-x64 (6.12.105+)，缺少 macOS Apple WKWebView 宿主、Rust cargo/rustc 工具链，无法构建并启动原生 Tauri WKWebView 应用包，严禁伪造 PASS，已诚实标记为 BLOCKED。
- **正式签收复核步骤**:
  - [ ] 在 Apple Silicon / Intel macOS 宿主执行 cargo test --manifest-path src-tauri/Cargo.toml 与 npm run tauri:build。
  - [ ] 启动原生 .app 包，确认 WKWebView Retina DPR=2 帧缓冲尺寸（2880x1800）与 CSS 视口（1440x900）严格对齐。
  - [ ] 验证原生文件系统存档原子写锁（写临时文件 -> fsync -> rename）与 Steam Cloud 同步目录边界。
  - [ ] 连续执行 5 轮「标题 -> 新游戏 -> 城镇/瀑布/战斗 -> 返回标题」，通过 Instruments 确认 WKWebView GPU 纹理与音频句柄零持续增长。
  - [ ] 验证手柄（DualSense / Xbox Controller）在原生 WKWebView Gamepad API 下的焦点环导航与死区响应。
  - [ ] 采集实机 EXT_disjoint_timer_query_webgl2 或 Metal System Trace GPU 耗时，确认标准质量档 GPU 帧耗时 <= 11.0ms。

### 3. `hardware_webgl2_gpu_timer` (NOT_RUN - `HARDWARE_GPU_TIMER_UNAVAILABLE_IN_HEADLESS_CONTAINER`)
- **阻断原因**: 当前 Linux 容器无物理 GPU 显示会话与 EXT_disjoint_timer_query_webgl2，报告已诚实标注 gpuMeasured=false 且 gpuTimeMs=null；正式发行前须在 macOS Retina 实机采集 7 大标准场景 GPU 帧耗时 <= 11.0ms。
- **正式签收复核步骤**:
  - [ ] 在 macOS Retina (1440x900@dpr2, standard 质量档) 分别运行标题、城镇、瀑布、战斗、衣橱、航海、地下城各 3600 帧，导出 FrameProbe JSON 并确认 gpuTimeMs <= 11.0ms、drawCalls <= 220、triangles <= 600,000。

## 2. Wave 5 `I5` 串行 Feature 激活顺序与回退规则

同 Wave 的扩展模块可并行开发，但集成器 `I5` 在合入主干后的特性激活必须严格按以下 7 级顺序**串行开启**；每开启一级均须复跑核心旅程并核对帧耗时、存档体积与内存曲线，任一扩展未达标时立即关闭该 Feature 并保留其 `SaveEnvelope` 存档切片：

| 串行阶段 | 功能域 | Feature IDs | 默认门控策略 | 激活准入与回退门禁 |
|---|---|---|---|---|
| Stage 0 | Tier 0 核心可玩闭环基线 | `coreLifecycle, coreCharacter, coreMovement, coreWorld, coreTime, coreDialogue, coreQuests, coreCombat, coreInventory, coreEconomy, coreRig, coreAudio, coreSave` | `ENABLE_MANDATORY` | 标题0仿真Tick、创角保真、战斗/任务/经济单写、原子存档往返100%通过 |
| Stage 1 | Tier 1 农牧采集与锻造炼金制作 | `farming, husbandry, fishing, cooking, dining, mining, metallurgy, alchemy` | `ENABLE_SERIAL_STEP_1` | 启用后复跑核心旅程，餐桌单次扣款上菜幂等，P95帧耗时与堆内存无退化 |
| Stage 2 | Tier 1 140款衣橱染色、冒险者公会与陆空坐骑 | `wardrobe, guilds, mounts, regionalTrade` | `ENABLE_SERIAL_STEP_2` | 140款服饰唯一garmentId图集与穿模回归通过，坐骑胶囊体接地面高度一致 |
| Stage 3 | Tier 2 租铺经营与拍卖行原子交割 | `shopkeeping, auction` | `GATE_VERIFIED_THEN_ENABLE` | 满包/余额不足100%回滚零扣款，租铺店员与陈列跨存档恢复一致；异常则关闭该Feature并保留存档切片 |
| Stage 4 | Tier 2 远洋航海八岛与地下六层迷宫 | `maritime, eightIslands, deepDungeon, floatingIslands` | `GATE_VERIFIED_THEN_ENABLE` | 船体碰撞/舵手交互槽/八岛语义ID映射与地下分层小地图通过后逐项开启 |
| Stage 5 | Tier 2 伙伴宠物AI与随身乐器演奏 | `companions, instruments` | `GATE_VERIFIED_THEN_ENABLE` | 宠物单一更新源避让与乐器手部挂点/姿态过渡验证通过后开启 |
| Stage 6 | Experimental 四端权威同步联机 | `multiplayer` | `KEEP_DISABLED_UNTIL_FOUR_CLIENT_VERIFIED` | 必须通过真实四客户端100ms延迟/2%丢包及断线重连测试后方可解除Experimental门控，否则生产默认保持关闭 |

## 3. 正式放行复核命令清单

```bash
# 1. 生成最新发行 QA 矩阵 JSON 与阻断报告
node scripts/release/run-release-qa.mjs

# 2. 在具备全部原生与实机签收证据后执行严格发行门禁校验（任一必需项为 NOT_RUN/BLOCKED 将返回非零退出码）
node scripts/release/run-release-qa.mjs --strict-release-gate

# 3. 契约锁与模块权属复核
node scripts/engineering/check-contracts.mjs
node scripts/engineering/run-wp.mjs WP-05-09
```

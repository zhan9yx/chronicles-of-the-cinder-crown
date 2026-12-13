# 《烬冠之门》Chronicles of the Cinder Crown (V19) 深度审计与重构总蓝图

> **Master Engineering & Remediation Blueprint · Part 1/4**
>
> 技术栈：Three.js 0.170.0 / WebGL2 / Vite 5 / Tauri 2 / Rust  
> 审计基线：`1f9604198cf0042491d91e7c4d5693892a1ef40e` 及当前工作树  
> 审计范围：完整源码依赖图、核心执行路径、内存生产构建、Node.js 独立运行与 CPU 采样、16 张仓库场景截图及实时主菜单截图。

**证据等级约定**

- **[实测]** 已执行真实模块、构建或独立测试得到的数据。
- **[源码]** 已定位实际执行逻辑及调用关系。
- **[视觉]** 截图直接可观察的问题。
- **[待测]** 具有明确代码依据，仍需浏览器或原生 GPU 实测。
- **[目标]** 后续工程验收预算，不代表当前成绩。

受运行环境审批限制，本次未获得真实 Chrome GPU 和 WKWebView 帧时间。下文 Node.js 数据用于定位 CPU 根因，不能直接等同于实机 FPS。

---

# 第零部分：项目现状体检总览

## 0.1 真实代码规模与依赖拓扑

### 0.1.1 项目规模

经过文件统计及 Rollup AST 依赖解析，实际规模如下。

| 指标 | 实际结果 |
|---|---:|
| JavaScript 源码文件 | 83 |
| CSS 源码文件 | 1 |
| `src/` 源码总行数 | **683,864** |
| 其中 JavaScript | 671,125 行 |
| 源码总体积 | 29,558,157 Bytes |
| 超过 10,000 行的 JS 文件 | 22 |
| 上述超大文件合计 | 344,124 行 |
| 静态模块依赖关系 | 404 条去重边 |
| `main.js` 直接依赖 | 53 个不同源码模块 |
| `main.js` 静态可达范围 | 82/83 个 JS 文件，含入口 |
| 动态 `import()` 表达式 | 2 处 |
| 检出的静态循环依赖 | 0 |

原先估计的约 85 个核心模块基本符合工程规模。真正的问题是几乎全部源码被纳入同一启动依赖图，且大量目录定义、程序化建模、游戏规则、业务状态与 UI 直接互相引用。

### 0.1.2 超大文件热点

| 文件 | 行数 | 主要架构风险 |
|---|---:|---|
| `src/main.js` | 24,318 | 启动、状态、输入、存档、战斗、展示脚本全部集中 |
| `src/world/ProceduralKingdomsAndSettlements3D.js` | 23,717 | 建筑模板、聚落生成、碰撞、经济混合 |
| `src/dungeons/ProceduralAincradLabyrinth3D.js` | 23,058 | 地牢生成与运行时控制器耦合 |
| `src/systems/LogHorizonEncountersAndWorldEvents.js` | 21,292 | 大型事件目录与运行时混合 |
| `src/world/expansions/CreatureAndMonsterSculpts.js` | 21,138 | 巨量生物雕刻模板 |
| `src/systems/FishingAndCookingSystem.js` | 20,542 | 食材目录、玩法、建模、预览混合 |
| `src/world/CorrelatedNpcAndEnemyGenerator3D.js` | 19,771 | NPC 生成、日程、碰撞、行为、表现 |
| `src/ui/DiegeticHudController.js` | 18,144 | UI 状态、样式、业务操作、创角 |
| `src/world/UnifiedOpenWorldDirector.js` | 16,014 | 世界调度与多个子系统重复拥有状态 |
| `src/world/HeroicMiniatureSculptor3D.js` | 14,311 | 角色建模、装备、动作、时装适配 |
| `src/world/WildernessFaunaAndEcology3D.js` | 14,277 | 全大陆生态与实时模拟 |
| `src/ui/CartographicAtlasAndPortraits.js` | 13,924 | 地图生成、画像、小地图渲染 |
| `src/ui/SvgIconsAndTheme.css` | 12,739 | 多版本样式覆盖，392 行包含 `!important` |

### 0.1.3 当前依赖结构

```mermaid
graph TD
    A[index.html] --> B[main.js]
    B --> C[SceneRenderer3D]
    B --> D[UnifiedOpenWorldDirector]
    B --> E[UnifiedRulesAndNarrativeBridge]
    B --> F[DiegeticHudController]
    B --> G[V10-V19 游戏系统]
    B --> H[SteamPlatformAndSaves]
    D --> I[地形 建筑 NPC 生态]
    D --> G
    E --> G
    E --> H
    F --> G
    F --> I
    F --> J[体素图标与画像]
    I --> K[VoxelMesherAndShaders]
    G --> K
    C --> K
```

其中：

- `UnifiedOpenWorldDirector.js:33–297` 直接依赖 41 个模块，静态可达 63 个。
- `UnifiedRulesAndNarrativeBridge.js:22–325` 静态可达 47 个模块。
- `DiegeticHudController.js:7–81` 静态可达 60 个模块。

**架构结论：只给 Vite 增加几个 manualChunks 无法解决启动问题。必须切断标题页、规则层、UI 层对完整世界与建模实现的静态依赖。**

---

## 0.2 V10→V19 历史叠加与重复模块审计

| 系统 | 实际文件及代码位置 | 审计结论与处理 |
|---|---|---|
| 音频 | `src/audio/ProceduralAudio3D.js:1652–7857`、`ProceduralFantasyAudio.js:217–2470` | 后者继承前者。分别存在 2719、781 行定时调度器。保留继承关系，统一调度与生命周期 |
| 战斗特效 | `src/engine/KinematicCombatAndSpellVfx3D.js:3503–8793`、`src/systems/CombatAndSkillVFX3D.js:3189–5636` | `main.js:8504,8768,21521–21544` 同一行动可进入两套表现路径。统一一次施法事件及一次命中回调 |
| 季节天气 | `AtmosphereAndWeather3D.js:777–2653`、`SeasonsAndDynamicWeather3D.js:6682–8061` | `main.js:741–750` 共享日历和粒子对象，但保留多个控制入口。统一时间所有权 |
| 商贸 | `RegionalTradeAndCaravans.js:3443–5987`、`SwordCoastTradeAndCaravanSystem.js:6201–7733`、`RegionalEconomyAndTradeGoods.js:866–1411` | 第二套继承第一套，第三套未进入主入口静态依赖图。保留有效扩展，隔离遗留实现 |
| 商店结算 | `ProgressionLootAndMerchants.js:5357–6413`、`main.js:5398,10041–10057` | 商贸系统、装备经济管理器及主程序自行扣款并存 |
| 坐骑 | `systems/MountingAndAerialFlight3D.js:5755–7862`、`world/FloatingIslandsAndMounts3D.js:8683–11801` | 扩展继承基础控制器，存在重复推进，详见 1.3 |
| 地下迷宫 | `UnifiedOpenWorldDirector.js:2650–2657`、`main.js:11014–11023` | 两处创建 `LabyrinthInstanceController3D`，存在活动地牢状态分裂风险 |
| V19 世界系统 | `UnifiedOpenWorldDirector.js:11829–11954`、`main.js:19550–19754` | 航海、宠物、开店、矿业、炼药、音乐、NPC 生活、衣橱等重复实例化 |
| 任务叙事 | `EmergentQuestsAndLore.js:4497–5356,5875–6603`、`MultiStageQuestChainsA.js:8930–9650`、`UnifiedRulesAndNarrativeBridge.js:2527–5114` | 多类任务引擎具备真实逻辑，需统一任务进度、奖励事务与存档 |
| UI | `DiegeticHudController.js:6137–16950`、`GuildFishingCookingTradeUI.js:6052–9565`、`V11ExpansionPanelsUI.js:3874–12567`、`InteractiveDialogueModalUI.js:845–1436` | 多套弹窗、快捷键、独立业务状态并存 |
| 室内物件 | `world/InteriorPropsAndMicroDetails.js`、`world/expansions/InteriorPropsAndMicroDetails.js:3834–4048` | 同名文件承担不同职责，前者还依赖后者。重命名并明确模板与实例化边界 |
| 存档 | `main.js:5881–5952`、`SteamPlatformAndSaves.js:3577–3910`、`src-tauri/src/main.rs:344–421` | 三层协议未完全对齐，已经复现字段丢失 |
| 图标 | `BakedFantasyArtAtlases.js:145–183`、`PolychromeIconLibrary.js:2336–2452`、`VoxelIsometricIconRenderer.js:5777–5857` | 多种接口最终回到运行时体素栅格化 |
| 展示脚本 | `main.js:18547–19496,22150–24305` | 大量场景摆拍、镜头锁定、UI 强制覆盖代码进入正式入口 |

**禁止按文件名或版本号直接删除旧模块。** 当前多处属于真实继承与兼容层，应先完成调用方迁移、行为回归及存档验证。

---

## 0.3 Top 10 致命根因

| 排名 | 严重度 | 根因 | 精确证据 |
|---:|---|---|---|
| 1 | P0 | 600 个 NPC 的高频地形与碰撞模拟 | `CorrelatedNpcAndEnemyGenerator3D.js:673–704,3159–3300`，稳定阶段世界更新约 85ms |
| 2 | P0 | 启动同步生成宏观地图与完整世界 | `main.js:811–815,1102,1649–2088`，独立构造合计约 2.9s |
| 3 | P0 | 首帧同步生成景观、建筑、微体素几何 | `UnifiedOpenWorldDirector.js:10884–10918`，首次更新约 1.5s |
| 4 | P0 | 标题页持续执行世界模拟 | `main.js:10254–10652`，飞越分支未提前返回 |
| 5 | P0 | Retina 高分辨率、4096 阴影和 Bloom 同时启用 | `SceneRenderer3D.js:4966–5016,5143–5202,5310–5327` |
| 6 | P0 | 多个控制器争用键盘与镜头 | `main.js:6964–7113`、`SceneRenderer3D.js:1318–1355`、`DiegeticHudController.js:6873–6956` |
| 7 | P0 | 地形网格顶面与导航高度不一致 | `MicroVoxelDioramaBuilder.js:4111–4132,4360–4393,11551–11587`，实测大量 0.25m 偏差 |
| 8 | P0 | 存档、交易、创角接口错配 | `main.js:5948–5951,157方向之外的20200–20287,20847–20917,21160–21179`，已复现资产丢失和多次结算 |
| 9 | P0 | 多套时间与日程推进逻辑 | `main.js:9245–9289,16770–16787`，NPC 回退时钟达每秒 4.8 游戏分钟，长休重复推进日历 |
| 10 | P1 | UI、图标、展示脚本与真实玩法脱节 | `DiegeticHudController.js:15793–15814`、`main.js:23979–24153`，140 件衣服仅映射 9 个图标，联机展示手工生成远端角色 |

> 第 8 项创角主程序定位为 `src/main.js:20200–20287`，对应 UI 确认逻辑位于 `src/ui/DiegeticHudController.js:15746–15769`。

**总体判断：当前首要瓶颈已经明确落在 CPU 世界模拟和同步建模。仅降低画质、减少粒子或调整 WebGL 参数，无法让现有工程稳定达到 60 FPS。**

---

# 第一部分：性能优化专项方案

## 1.0 实测基线与目标预算

### 1.0.1 已取得的运行数据

采用默认种子 `CINDER-7042-GORGE`，真实 Three.js Scene、`MacroWorldGraph`、`UnifiedOpenWorldDirector`，设置 `fastBoot:true`、`renderRadius:3`，固定世界焦点 `(0,5)`，以 `1/60` 秒推进。

| 测试项目 | 实测结果 |
|---|---:|
| Node.js 导入主入口 | 578ms |
| `bootstrapAllRulesAndCatalogs()` | 16.5ms |
| 宏观世界图构造 | 638–642ms |
| 世界导演构造 | 2,275–2,285ms |
| 第一次世界更新 | 1,470–1,545ms |
| 第二次世界更新 | 622ms |
| 第 14 次更新 | 479–509ms |
| 后续稳定世界更新 | 约 83–87ms |
| 第 14 次更新地面高度查询 | 52,929 次 |
| 第 14 次更新宏观采样 | 118,993 次 |
| 第 20 次更新地面高度查询 | 9,992 次 |
| 第 20 次更新宏观采样 | 34,091 次 |
| 大陆巡逻角色 | 600 |
| 55 次更新后场景节点 | 2,362 |
| Mesh / InstancedMesh | 1,269 / 43 |
| 投射阴影 Mesh | 925 |
| 唯一几何体 | 859 |
| 场景几何理论三角形总量 | 2,445,372 |

上述运行未包含主程序其他系统及真实 GPU 绘制。场景 Mesh 数量、理论三角形总量与实际可见 Draw Calls、提交三角形必须分别统计。

### 1.0.2 性能验收预算

以 1440×900 CSS 像素、Retina DPR 2 的 macOS 设备作为标准测试环境，硬件型号与系统版本必须纳入基准报告。

| 指标 | 标准档目标 | 高画质目标 |
|---|---:|---:|
| 冷启动至标题可交互 | <2s | <3s |
| 默认预设进入可操作世界 | <3s | <5s |
| 稳态 FPS | ≥60 | ≥60 |
| 帧耗时 P95 | ≤16.7ms | ≤16.7ms |
| 帧耗时 P99 | ≤25ms | ≤30ms |
| 世界模拟 CPU | ≤3ms | ≤4ms |
| GPU 绘制耗时 | ≤11ms | ≤13ms |
| 全帧 Draw Calls | ≤220 | ≤350 |
| 可见三角形 | ≤60万 | ≤100万 |
| 阴影提交 | ≤60 calls | ≤100 calls |
| 估算 GPU 资源 | ≤384MiB | ≤640MiB |
| JS Heap 稳态 | ≤350MiB | ≤500MiB |
| 热更新长任务 | 无 >50ms | 无 >50ms |

---

## 1.1 启动与加载链路

### P0-01：拆除全量启动入口

**源码定位**

- `index.html:7,55`
- `src/main.js:20–542,719–1102`
- `vite.config.js:27–45`

**[实测] Vite 内存生产构建**

| 产物 | 原始大小 | gzip |
|---|---:|---:|
| 主 JS | 17.57MB | 5.80MB |
| Three.js | 515.7KB | 131.4KB |
| CSS | 213.4KB | 40.9KB |

当前仅将 Three.js 独立分包，世界生成、角色雕刻、全部生活系统和展示脚本仍进入巨型主包。

**改造结构**

```text
src/
  boot/
    entry.js
    TitleScreen.js
    AssetManifest.js
    BootstrapCoordinator.js
  runtime/
    GameRuntime.js
    Session.js
    FeatureRegistry.js
  features/
    combat/
    settlement/
    labyrinth/
    maritime/
    wardrobe/
    multiplayer/
  dev/
    showcase/
```

```js
// boot/entry.js
import { mountTitle } from './TitleScreen.js'

mountTitle({
  async newGame() {
    const { openCreator } =
      await import('../features/creator/index.js')
    return openCreator()
  },

  async enterWorld(snapshot) {
    const { createRuntime } =
      await import('../runtime/GameRuntime.js')
    return createRuntime(snapshot)
  }
})
```

**红线**

- 标题入口禁止静态导入 `main.js`、世界导演、完整规则目录。
- `vite.config.js:8–10` 的 `keepNames:true` 必须保留。聚落、坐骑、地牢等实现存在 `this.constructor.name` 依赖。
- 标题页首包 JS gzip ≤250KB。
- V18/V19 Showcase 通过开发构建条件隔离，正式包不注册全局调试入口。

### P0-02：主菜单彻底脱离世界仿真

`main.js:10254–10267` 仅调整飞越镜头，后续仍执行：

- `10333–10349` 世界流送与生成。
- `10401–10452` 农业、生物、建筑、钓鱼与动画。
- `10456–10477` V19 子系统和天气。
- `10575–10607` 实体遍历、裁剪、预测流送。
- `10652` 完整 3D 渲染。

**[视觉] 主菜单截图** 已存在高密度城镇、河流、瀑布、桥梁及 NPC，标题界面承担了接近正常游戏的场景成本。

建议直接使用离线渲染的城镇背景，叠加低成本漂浮粒子及环境音。可选实时飞越使用独立 `TitleScene`。

```js
switch (app.phase) {
  case 'TITLE':
    titleScene.renderIfDirty(now)
    return
  case 'CREATOR':
    creatorPreview.render(now)
    return
  case 'PLAYING':
    runtime.frame(now)
    return
}
```

标题页目标为零 NPC、零世界 Chunk、零业务 Tick。动态背景上限 30 FPS、30 Draw Calls，静态背景采用事件驱动渲染。

### P0-03：纠正图标启动瓶颈判断

`VoxelIsometricIconRenderer.js:5166–5174,5777–5857` 注册 616 个图标，首次访问执行同步栅格化和 PNG 编码。

`BakedFantasyArtAtlases.js:145–183` 使用 Proxy 延迟解析。

**实测主入口导入和规则初始化期间，图标栅格化次数均为 0。** 强制预热全部 616 个图标的 Node.js 独立耗时约 214ms。

因此不能将当前数秒启动延迟全部归因于图标。浏览器首次打开大量物品面板时，Canvas 编码和 DOM 图片解码仍有卡顿风险。

处理方案：

1. 构建期生成图标 PNG/WebP Atlas 和 UV Manifest。
2. 标题页仅读取导航图标。
3. 背包、时装、餐饮图集按域加载。
4. 正式运行时禁止同步执行全量 `prewarmVoxelIconCache()`。

### P1-01：世界生成 Worker 化

CPU Profile 已定位：

| 热点 | 样本占比，含子调用 |
|---|---:|
| `ContinuousHorizonAndRoadside3D.js:8420` `_generateSeedDrivenPois` | 37.8% 构造阶段 |
| `NaturalBiomesAndWonders.js:4620` `_ensureGeologicalWondersCalibrated` | 36.7% |
| `WildernessFaunaAndEcology3D.js:7454` `_generateContinentEcology` | 23.3% |
| `VoxelMesherAndShaders.js:1799` `buildGreedyVoxelGeometry` | 60.6% 前两次更新 |
| `RoadsideAndScenicArchitecture3D.js:10501,10635` | 45.4% |
| `UnifiedOpenWorldDirector.js:6247` `_streamRegionalFacilitiesAround` | 15.9% |

占比存在调用栈重叠，不能直接相加。

尤其需要检查 `NaturalBiomesAndWonders.js:4625–4628`：首次访问奇观目录可能另外构造默认种子 `cinder-crown-sword-coast` 的宏观地图。

**Worker 接口契约**

```ts
interface ChunkRequest {
  epoch: number
  seed: string
  cx: number
  cz: number
  lod: 0 | 1 | 2
  priority: number
  generatorVersion: number
}

interface ChunkResult {
  epoch: number
  key: string
  positions: Float32Array
  normals: Int8Array
  colors: Uint8Array
  indices: Uint32Array
  surfaceHeight: Int16Array
  occupancy: Uint8Array
  instanceTransforms: Float32Array
}
```

调度策略：

- Worker 数量 `clamp(hardwareConcurrency - 2, 1, 4)`。
- 首先生成玩家脚下 Chunk、出生点碰撞及必要任务 NPC。
- 其余 Chunk 按距离、镜头方向、移动速度排序。
- 使用 Transferable ArrayBuffer 传输几何数据。
- GPU 上传与 Scene 挂载限制为每帧 1.5ms。
- `epoch` 隔离换种子、读档和地牢切换产生的过期结果。
- 同一种子与生成器版本必须产生确定性世界数据。

---

## 1.2 渲染管线与 GPU 优化

### P0-04：统一 Retina、抗锯齿、阴影与后处理预算

`src/engine/SceneRenderer3D.js`：

| 行号 | 当前实现 | 问题 |
|---|---|---|
| 4966–4974 | `antialias:true` | 默认申请 MSAA |
| 5008–5016 | DPR 上限 2，PCFSoftShadowMap | Retina 填充率增加至 4 倍 |
| 5143–5202 | 硬件渲染阴影 4096 | 高分辨率深度与阴影采样成本 |
| 5310–5327 | EffectComposer + Bloom + Output | 多级全屏 RenderTarget |
| 7086–7099 | 普通硬件低画质仍开阴影 | 低档降载不足 |
| 7793–7810 | 连续 45 帧超过 34ms 才降档 | 响应过慢且与 Governor 并存 |

1440×900 在 DPR 2 下实际绘制 518.4 万像素。仅 Composer 双缓冲 RGBA16F 颜色附件理论占用约 **79MiB**，尚未包含深度、Bloom 多级缓存和阴影。

```js
const GRAPHICS = {
  low: {
    dpr: 0.85, shadow: 0, bloom: false,
    foliage: 0.3, water: 0
  },
  balanced: {
    dpr: 1.0, shadow: 1024, bloom: false,
    foliage: 0.55, water: 1
  },
  high: {
    dpr: 1.25, shadow: 2048, bloom: true,
    foliage: 0.85, water: 2
  }
}
```

- 默认选择 balanced。
- DOM 保留原生 Retina 清晰度，只降低 WebGL 内部分辨率。
- 增加总像素上限：`dpr ≤ sqrt(pixelBudget/(width*height))`。
- Bloom 关闭时延迟创建 Composer，释放闲置 RenderTarget。
- `PerformanceAndCullingOptimizer3D.js:1174–1440` 成为唯一动态画质控制器。

### P0-05：阴影分层与更新降频

当前世界独立测试已有 925 个 `castShadow` Mesh。Three.js `WebGLShadowMap.js:66` 默认 `autoUpdate=true`。

```js
renderer.shadowMap.autoUpdate = false

if (sunMoved || chunkChanged ||
    casterChanged || shadowTimer >= 0.1) {
  renderer.shadowMap.needsUpdate = true
}
```

- 近景主要角色保留动态阴影，移动时提升刷新频率。
- 20–45m 使用简化投影体。
- 45m 之外关闭动态投影。
- 草、微小装饰、远景 NPC 使用 AO 和接触阴影。
- 静态场景阴影仅在光照或几何变化时刷新。

### P1-02：降低 Draw Calls 与角色分件成本

**[实测] 单角色几何**

| 配置 | 可见 Mesh | 三角形 |
|---|---:|---:|
| 基础 Wizard | 7 | 11,022 |
| 基础 Fighter | 7 | 8,966 |
| 人类 Wizard 全七槽时装及乐器 | 18 | 24,810 |
| 侏儒同配置 | 18 | 24,906 |

源码锚点：

- `HeroicMiniatureSculptor3D.js:8865–9205`
- `WardrobeFashionAndDyeSystem3D.js:2651–2728`
- `InstancedMicroFoliage3D.js:4202–4413,4573–8284`

建立统一批次键：

```ts
type BatchKey = {
  chunk: string
  geometryId: number
  materialId: number
  lod: number
  shadowMode: number
  transparency: number
}
```

| 距离 | 表现策略 | 单角色预算 |
|---|---|---:|
| 0–12m | 完整骨骼、时装与面部 | ≤18 Mesh |
| 12–30m | 同骨骼附件合批，隐藏细小饰品 | ≤8 Mesh |
| 30–60m | 简化刚性姿态及低模代理 | ≤3 Mesh |
| 60–105m | 批量实例或方向精灵 | 摊销 ≤1 Call |
| >105m | 逻辑记录，卸载表现 | 0 |

静态建筑按 Chunk 合并，同模板树木、灯具、货物采用 InstancedMesh。避免全地图合成单一巨大 Mesh，否则会丧失有效视锥裁剪。

### P1-03：Shader 分档

`VoxelMesherAndShaders.js` 中：

- `2201–3844`：大型体素 PBR Shader。
- `2398–2450`：三平面程序噪声。
- `2712–3078`：石材、板岩、草地与岩层细节。
- `4116–4791`：河流及瀑布材质。
- `6105–7147`：四层水体材质、焦散、飞溅和彩虹。
- `7262–7510`：水层几何创建。

普通 Chunk 使用 `MicroVoxelDioramaBuilder.js:2391,10424–10425` 的河流材质，不能将所有水面都视为四层渲染。当前焦散实现中也存在明确采用双波纹替代 Voronoi 的路径。

改造要求：

1. 通过编译期 `defines` 裁掉低档昂贵分支。
2. 近景保留三平面细节，远景改用顶点色和离线纹理。
3. 标准档水面只保留主体与必要泡沫。
4. 四层水体限定近景重点水域。
5. 彩虹、瀑布雾与极光按可见范围和天气启用。
6. 统计 Shader 编译时间及 Program 数量，预编译高频变体。

---

## 1.3 主循环 CPU、GC 与 DOM 抖动治理

### P0-06：600 NPC 高频模拟止血

这是当前**优先级最高的持续性能问题**。

稳定阶段 Node CPU Profile：

| 函数 | 包含子调用的采样占比 |
|---|---:|
| `CorrelatedNpcAndEnemyGenerator3D.js:3159` `update` | 75.0% |
| `UnifiedOpenWorldDirector.js:10225` `getWalkableY` | 70.7% |
| `CorrelatedNpcAndEnemyGenerator3D.js:673` `sampleGroundAndSlopeAt` | 67.0% |
| `NaturalBiomesAndWonders.js:6118` `queryGeologicalWonderFloorY` | 43.0% |
| `CorrelatedNpcAndEnemyGenerator3D.js:2102` `_canOccupy` | 42.5% |
| `WildernessFaunaAndEcology3D.js:10423` `update` | 16.3% |

`sampleGroundAndSlopeAt` 同时采样中心和四邻域，`getWalkableY` 又检查建筑、奇观、聚落、码头等多个目录。NPC 更新末尾 `3285–3287` 执行两次空间分离及一次地面对齐。

现有 `PerformanceAndCullingOptimizer3D.js:18–34` 虽然提供 28/56/105m 四档 LOD，主要控制动画和可见性，无法阻止世界导演提前执行 NPC 全量模拟。

**实施分频模拟**

| 范围 | AI | 碰撞与移动 | 动画 |
|---|---:|---:|---:|
| 玩家与战斗对象 | 30Hz | 60Hz | 60Hz |
| 0–20m NPC | 10Hz | 20Hz | 30Hz |
| 20–50m NPC | 4Hz | 8Hz | 15Hz |
| 50–105m NPC | 1Hz | 2Hz | 6Hz |
| 105m 之外 | 日程事件驱动 | 无逐帧碰撞 | 无 |

```js
for (const id of activeSpatialCells) {
  const actor = actors[id]
  if (now < actor.nextThinkAt) continue

  const dt = now - actor.lastThinkAt
  simulateActor(actor, Math.min(dt, 0.25))

  actor.lastThinkAt = now
  actor.nextThinkAt = now + actor.interval
}
```

按 `entityId` 哈希错峰，禁止 600 个角色同帧唤醒。远景按路线与时间解析位置，进入近景后执行一次落地和合法性修正。

### P1-04：地面查询空间索引

为 `UnifiedOpenWorldDirector.js:10225–10374` 建立共享空间查询层。

```ts
interface SpatialCell {
  terrain: Int16Array
  flags: Uint8Array
  floorIds: Uint32Array
  obstacleIds: Uint32Array
  entityIds: Uint32Array
  revision: number
}
```

- Chunk 16m，地形 0.25m，对应 64×64 高度表。
- 建筑、奇观、码头使用 8m 空间哈希。
- NPC 动态分离采用 2m 邻域网格。
- 保留多层楼面候选及 `referenceY`。
- 缓存键包含坐标、楼层、世界域及 `revision`。
- 仅在地形、建筑或门状态改变时失效。

目标将稳定帧 `getWalkableY` 从约 10,000 次降至 500 次以内，完整宏观地形求值降至 1,000 次以内。

### P0-07：消除重复 Tick

已证实坐骑具有多条更新路径：

1. `main.js:10281` 调用 `mountController.update()`。
2. `main.js:22077–22083` 调用 `stepEntourageSimulation()`。
3. `UnifiedOpenWorldDirector.js:13278–13287` 同样调用该方法。
4. `FloatingIslandsAndMounts3D.js:11616–11623` 方法内部再次调用 `update()`。

相同坐骑控制器在条件满足时可能一帧推进三次。该方法 `11672–11676` 还会更新宠物，主程序 `21981–21989` 也存在宠物更新。

另有 `main.js:22011` 将累计时间作为小动物更新的第二参数，而 `SmallCrittersAndDropReachability3D.js:2747–2752` 需要的是 `dtSec`，内部会截断至 0.25 秒。

统一运行时注册：

```js
function tickOnce(system, frameId, dt) {
  if (system.lastFrameId === frameId)
    throw new Error(`Duplicate tick: ${system.id}`)

  system.lastFrameId = frameId
  system.update(dt)
}
```

开发环境重复 Tick 直接报错，正式环境记录计数并跳过重复执行。

### P0-08：小地图、射线与战斗剖切

| 位置 | 当前问题 | 改造 |
|---|---|---|
| `CartographicAtlasAndPortraits.js:13076` | `Number(undefined) ?? 72` 实测为 `NaN`，默认限频失效 | `Number(opts.minFrameIntervalMs ?? 100)` |
| `main.js:10622–10645` | 每帧先生成地图数据，内部限频无法节约上游 | 调用前 8–10Hz 限频 |
| `main.js:6682–6744` | 战斗鼠标移动直接 Raycast 和 A* | 合并 pointermove，最多 20Hz |
| `SceneRenderer3D.js:7286–7305` | 多组递归射线检测 | 空间索引筛选候选，简化碰撞代理 |
| `main.js:22060–22070` | 每帧剖切并重建移动和威胁环 | 单位、位置、移动力变更时更新 |
| `SceneRenderer3D.js:2855–2958` | 强制更新矩阵及场景遍历 | 注册可剖切建筑集，按空间查询 |
| `SceneRenderer3D.js:3488,3545,3555` | 战术控制器内部另有剖切入口 | 收敛为一次检测 |

### P1-05：对象池与 DOM Dirty Flag

`main.js:10512–10547,10584–10594,10663–10687` 存在实体线性查找、坐标对象重建和临时数组分配。HUD `9733–9797` 每次更新创建集合、过滤数组及维护标签节点。

实施：

```js
const Dirty = {
  PARTY: 1,
  INVENTORY: 2,
  ACTIONS: 4,
  MAP: 8,
  QUEST: 16,
  SETTINGS: 32
}

function flushHud(mask) {
  if (mask & Dirty.PARTY) patchParty()
  if (mask & Dirty.ACTIONS) patchActions()
  if (mask & Dirty.MAP) patchMinimap()
}
```

- `Map<entityId, Entity>` 替代循环内 `worldEntities.find()`。
- 每个系统独占 Scratch Vector、Matrix、Box、RaycastResult。
- 标签节点复用，坐标仅变化时写 `transform`。
- 固定 UI 使用事件委托与增量更新。
- 世界标签 15–30Hz，小地图 10Hz，环境说明 4Hz。
- 禁止战斗、移动和镜头更新触发整个弹窗 `innerHTML` 重建。

---

## 1.4 Tauri 2 与 macOS WKWebView 专项

### P0-09：运行环境能力检测

`src-tauri/tauri.conf.json:12–29` 默认窗口 1280×800，最小 1024×640，启用全局 Tauri API。当前配置没有针对 Retina 独立限制绘制像素。

`vite.config.js:28–33` 使用 Safari 14 语法目标，但 Three.js 0.170.0 的 `WebGLRenderer.js:248` 实际申请 WebGL2。

启动时记录：

- `devicePixelRatio` 与真实 DrawingBuffer。
- WebGL2 创建结果及 Context Attributes。
- `MAX_TEXTURE_SIZE`、`MAX_RENDERBUFFER_SIZE`。
- 浮点颜色附件和 GPU Timer Query 能力。
- Canvas 尺寸、窗口缩放、显示器切换。

`SceneRenderer3D.js:4990` 对软件渲染器采用字符串判断，`mesa` 范围过宽。`main.js:10240–10241` 命中后额外等待 110ms，理论上限已低于 10 FPS。必须记录实际判定结果，避免误伤硬件加速环境。

### P0-10：资源泄漏与世界销毁

**[实测] 调用 `UnifiedOpenWorldDirector.dispose()` 后，Scene 仍残留：**

- 10 个节点。
- 2 个 Mesh，4,236 个理论三角形。
- `pet_companions_director_root`
- `mining_and_geology_root`
- `TabletopDiningPlatingDirector3DRoot`

源码风险：

- `main.js:3131–3142` 仅移除子节点。
- `main.js:19497–19534` 只显式销毁部分 V19 子系统。
- `VoxelMesherAndShaders.js:98,850–858,978` 使用全局材质 Set。
- `SceneRenderer3D.js:7845–7869` 已销毁 Composer，但还需核实独立 Bloom Pass 生命周期。

统一所有权：

```ts
interface ResourceScope {
  retain(resource: object): void
  release(resource: object): void
  onDispose(callback: () => void): void
  dispose(): void
}
```

- Session、Chunk、Actor、Modal 独立 Scope。
- 共享 Geometry、Material、Texture 引用计数归零才释放。
- 删除材质前注销 Shader Registry。
- 先停止 RAF、定时器、EventListener、Worker、联机，再移除场景。
- 支持 `webglcontextlost` 暂停及恢复重建。

连续 20 次新游戏、返回标题、切换地牢后，资源数量应回归稳定平台，禁止线性增长。

---

## 1.5 Wave 0 必做：性能剖析探针与验收基准

### 1.5.1 修正现有统计失真

`main.js:10246` 将 `dt` 限制在 1–50ms，`PerformanceAndCullingOptimizer3D.js:1395–1407` 使用该值计算帧率。真实 100ms 帧有可能按 50ms 进入统计。

`main.js:10233–10239` 还会在 Headless 模式第三帧后暂停循环。

**必须分离真实帧耗时、物理步长、动画步长和测试模式。**

### 1.5.2 新增 `src/perf/FrameProbe.js`

以下为可直接嵌入的基础实现。

```js
export class FrameProbe {
  constructor(capacity = 3600) {
    this.capacity = capacity
    this.frames = new Float32Array(capacity)
    this.spans = new Map()
    this.index = 0
    this.count = 0
    this.last = null
    this.longFrames = 0
    this.stats = {}
  }

  begin(now) {
    if (this.last !== null) {
      const ms = now - this.last

      this.frames[this.index] = ms

      if (ms > 50) this.longFrames++

      this.count = Math.min(
        this.capacity,
        this.count + 1
      )
    }

    this.last = now
  }

  start() {
    return performance.now()
  }

  end(name, start) {
    let buffer = this.spans.get(name)

    if (!buffer) {
      buffer = new Float32Array(this.capacity)
      this.spans.set(name, buffer)
    }

    buffer[this.index] = performance.now() - start
  }

  finish(renderer) {
    const info = renderer.info
    const s = this.stats

    s.calls = info.render.calls
    s.triangles = info.render.triangles
    s.geometries = info.memory.geometries
    s.textures = info.memory.textures
    s.programs = info.programs?.length ?? null
    s.heap = performance.memory?.usedJSHeapSize ?? null

    this.index = (this.index + 1) % this.capacity
  }

  snapshot() {
    const list = Array.from(this.frames)
      .filter(v => v > 0)
      .sort((a, b) => a - b)

    const pct = p => list.length
      ? list[Math.ceil(list.length * p) - 1]
      : null

    const total = list.reduce((a, b) => a + b, 0)

    return {
      ...this.stats,
      fps: total ? 1000 * list.length / total : null,
      p50: pct(0.50),
      p95: pct(0.95),
      p99: pct(0.99),
      longFrames: this.longFrames
    }
  }
}
```

嵌入 `main.js:_tick`：

```js
probe.begin(nowMs)

const start = probe.start()

worldDirector.update(x, z, dt, elapsed)

probe.end('world', start)

// 同样记录 AI、碰撞、动画、HUD、流送

const renderStart = probe.start()

renderer3d.render(dt)

probe.end('renderSubmit', renderStart)
probe.finish(renderer3d.renderer)
```

继续扩展每帧各子系统的 P95、最大值和调用次数。`snapshot()` 仅在导出或低频遥测时运行，避免排序进入热路径。

`SceneRenderer3D.js:7825–7833` 已关闭自动统计重置并在渲染前手动清零，保留该行为，确保 Composer 多 Pass 可以完整累计。

GPU 时间使用 `EXT_disjoint_timer_query_webgl2` 异步采样。扩展不可用时记为 `null`，不得用 JS 提交时间冒充 GPU 时间。WKWebView 同理，不支持的 Heap 字段必须明确标注。

### 1.5.3 标准回归场景

| 编号 | 测试场景 | 时长 | 核心检查 |
|---|---|---:|---|
| PERF-01 | 冷启动至标题 | 10 次 | TTI、首包、长任务 |
| PERF-02 | 标题静置 | 60s | 世界 Tick 必须为零 |
| PERF-03 | 创角与换装 | 90s | 几何增长、输入响应 |
| PERF-04 | 碎石水车峡谷步行 | 120s | NPC、地形查询、帧时间 |
| PERF-05 | 王都连续穿行 | 120s | Chunk 构建、Draw Calls |
| PERF-06 | 瀑布、暴雨、彩虹 | 60s | GPU Pass、透明填充 |
| PERF-07 | 餐馆、交易、衣橱 | 90s | DOM、图集、内存 |
| PERF-08 | 战斗与范围法术 | 120s | Raycast、剖切、粒子 |
| PERF-09 | 骑乘、航海与高速移动 | 120s | 流送峰值、重复 Tick |
| PERF-10 | 读档、地牢、返回标题 | 20 轮 | 资源释放与泄漏 |

每个场景分别执行浏览器生产构建与 Tauri Release，固定种子、视口、画质、移动脚本和预热时间。

### 1.5.4 施工验收红线

1. 每项优化必须提交同场景 Before/After 数据及截图。
2. 不得通过暂停 NPC、隐藏关键建筑、关闭实际玩法伪造性能成绩。
3. 禁止使用 Showcase 强制镜头和预置状态替代真实操作路径。
4. 性能基准不得保留 Headless 三帧停止机制。
5. 所有世界构建、异步流送必须支持取消及过期结果丢弃。
6. 不允许以降低碰撞精度、破坏旧存档或改变世界种子结果换取性能。
7. 未得到真实 GPU、WKWebView 数据的项目不得标为性能达标。

**第一部分施工顺序：先建立真实基准，再处理 NPC 全量模拟、标题世界隔离、同步建模、重复 Tick 及 Retina 渲染预算，最后进入 Shader、实例化与内存精调。** 这些工作完成前，继续增加大型玩法系统只会扩大当前性能与状态管理问题。

---

## 第二部分：穿模问题全链路审计与根治方案

> **审计基线**：V19，Git `1f9604198cf0042491d91e7c4d5693892a1ef40e`。下文源码路径均相对于 `src/`。实测数据来自前序真实模块、Three.js 场景及几何射线测试。截图用于识别视觉缺陷，尚未完成 macOS GPU 自动化回归。所有标有「建议」的参数均为施工初值。

### 2.0 总体诊断：当前缺少统一的空间约束体系

当前最大的架构问题，是地形生成、导航寻路、角色移动、建筑楼面、角色装扮、交互姿态和镜头分别维护空间判断，彼此缺乏统一契约。

| 空间域 | 当前实现 | 核心缺陷 | 严重度 |
|---|---|---|---|
| 地形 | Macro 高度采样、微体素网格 | 导航高度与最终网格顶面存在实际偏差 | P0 |
| 楼层 | 多系统独立查询楼面高度 | 高层覆盖低层、跨层吸附风险 | P0 |
| 建筑 | 二维 AABB、矩形楼面、局部门洞 | 胶囊半径、头部净空和连续碰撞不统一 | P0 |
| 移动 | 路径插值、位置吸附 | 高速移动和低帧率下可能越墙 | P0 |
| 时装 | 局部缩放、骨骼挂接、动态修正 | 身体与服装缺少共同的几何覆盖定义 | P1 |
| 交互 | 硬编码位置、动作字符串 | 动作注册、实体位置、姿态参数断连 | P0 |
| NPC/宠物 | 局部分离、独立更新 | 更新所有权重叠、时间参数错配 | P0 |
| 船只 | 中心点水深采样 | 船头、船尾、船舷可能穿岸 | P1 |
| 镜头 | 球坐标定位、局部遮挡处理 | 缺少统一相机体积碰撞 | P0 |

**建议新增统一空间服务层：**

```text
src/physics/
├── SpatialWorld.js             空间索引与碰撞层
├── SurfaceRegistry.js          多层支撑面
├── KinematicCapsule.js         胶囊扫掠与滑移
├── CharacterGrounding.js       脚底贴地与台阶
├── InteractionSocket.js        动作对齐与占用
├── RigAttachmentResolver.js    角色挂点
├── GarmentFitResolver.js       服装贴合与遮罩
├── LocalAvoidance.js           动态单位避让
├── HullCollision.js            船体与吃水
└── CameraCollision.js          镜头碰撞
```

统一使用米、秒、世界坐标 Y 向上。物理位置为角色双脚之间的支撑点，视觉模型、动作骨架与镜头只消费物理结果。

---

## 2.1 地形、斜坡、台阶、桥梁、水面与脚底穿模

### 2.1.1 P0：导航高度与实际微体素网格顶面不一致

#### 源码证据

| 文件 | 行号 / 符号 | 实际行为 |
|---|---|---|
| `world/MicroVoxelDioramaBuilder.js` | 37 `TERRAIN_VOXEL_SIZE` | 地形微体素尺寸 0.25m |
| 同上 | 2366–10886 `ChunkStreamer3D` | 16m Chunk，64×64 微体素列 |
| 同上 | 3019 `_evaluateTerritoryGradedHeight` | 领地独立地形整平 |
| 同上 | 3419 `buildChunkNow` | 实际地形建网入口 |
| 同上 | 3946–4048 | 格中心采样、领地高度修正 |
| 同上 | 4075、4087 | 道路混合、海底高度处理 |
| 同上 | 4111 | `topVy = floor(height * 4)` |
| 同上 | 4122–4126、4235–4238 | 邻域修坡、岸线高度修正 |
| 同上 | 4360 | `vy <= topVy`，包含最高体素 |
| 同上 | 11540–11587 `NavGrid3D` | 0.5m 导航格，直接使用 Macro 高度等数据 |
| `world/MacroWorldGraph.js` | 7132、7382–7571 `sampleMacro` | 返回宏观地面、桥梁、水体、熔岩信息 |

对于常规实心体素列，实际顶面为：

```js
const voxelSize = 0.25;
const topVy = Math.floor(height / voxelSize);
const renderedSurfaceY = (topVy + 1) * voxelSize;
```

而导航直接消费的 `height` 尚未完整包含微体素量化、道路整平、岸线抬升等最终结果。

#### 实测结果

默认种子 `CINDER-7042-GORGE`，执行 55 次世界更新后，对 9 个 `chunk_solid` 地形网格进行垂直射线采样。

| 采样项 | 结果 |
|---|---:|
| 有效地形射线命中 | 145 |
| 导航与网格偏差超过 5cm | **141** |
| 超差比例 | **97.24%** |
| `(-13.875,-11.875)` | 导航 6.00m，网格 6.25m |
| `(-13.875,-13.875)` | 导航 9.50m，网格 9.75m |
| 桥梁 `(0,5)` | 两者均为 5.50m |

该结果限定于此次种子、采样区域及有效命中集合，不能外推为全世界统计值。但已经足以证明地形高度存在系统性偏差。

**严禁直接给全部角色统一增加 0.25m。** 桥梁及部分独立楼面本身已经正确，整体抬高会制造新的悬空。

### 2.1.2 P0：从最终建网结果生成多层 Surface Registry

在 `buildChunkNow()` 完成地形修正、确定最终体素占据范围后，同步生成物理支撑面数据。

```ts
interface SurfaceSpan {
  id: number;
  domainId: number;       // 地表、地下城、浮岛、船舶
  floorId: number;        // 明确楼层
  ownerId: number;        // 建筑、桥、船等所有者
  bottomY: number;
  topY: number;
  normalX: number;
  normalY: number;
  normalZ: number;
  flags: number;
  revision: number;
}

enum SurfaceFlags {
  WALKABLE = 1,
  WATER    = 2,
  BRIDGE   = 4,
  STAIRS   = 8,
  INDOOR   = 16,
  MOVING   = 32,
  LAVA     = 64
}
```

每个 Chunk 使用紧凑数组保存：

```js
const offsets = new Uint32Array(64 * 64 + 1);
const topY = new Float32Array(spanCount);
const bottomY = new Float32Array(spanCount);
const flags = new Uint16Array(spanCount);
const floorIds = new Uint32Array(spanCount);
```

`offsets[cell]` 到 `offsets[cell+1]` 对应同一水平格中的全部垂直支撑层。

施工要求：

1. 地形建网与支撑面导出共享最终 `topVy`。
2. 桥梁、栈桥、建筑楼面作为独立 Span 插入，保留下面的河床、地表和低层。
3. 坡面使用与渲染一致的三角形及重心插值。
4. 网格卸载、建筑更改、家具移动后递增 `revision`。
5. Worker 可生成纯数组，主线程接收后注册。
6. 实时贴地禁止重新遍历全部建筑或对全部地形 Mesh 射线检测。

### 2.1.3 P0：解决桥上桥下、楼上楼下错误吸附

`world/UnifiedOpenWorldDirector.js`：

- `10197` `queryFishingPierDeckY`，独立栈桥支撑面。
- `10225–10321` `getWalkableY`，组合地牢、基础地形、王国、景观、敌对建筑、中立建筑、栈桥、奇观、POI 等高度。
- `10328–10363` `isWalkable`，部分楼面命中后直接成功。
- `10368–10374`，进一步覆盖导航查询行为。

现有查询存在无参考高度时倾向最高楼面、部分扩展楼面阻断地面回退的风险。

建议统一接口：

```ts
querySupport({
  x, z,
  feetY,
  radius,
  height,
  currentFloorId,
  domainId,
  maxStepUp,
  maxSnapDown,
  locomotion
}): SupportHit | null
```

候选筛选顺序：

```js
for (const surface of candidates) {
  if (surface.domainId !== actor.domainId) continue;
  if (!canEnterSurface(actor, surface)) continue;
  if (!hasHeadClearance(actor, surface)) continue;

  const dy = surface.topY - actor.feetY;

  if (dy > actor.maxStepUp) continue;
  if (dy < -actor.maxSnapDown) continue;
  if (surface.normalY < actor.minGroundNormalY) continue;

  consider(surface, Math.abs(dy), actor.floorId);
}
```

连续接触当前楼面优先，其次选择可达且高度差最小的支撑面。跨层必须经过楼梯、梯子、跳落、传送或明确的 Portal。

### 2.1.4 角色 Pivot 与 Ground-Snap

`main.js:3054–3128` `_snapPos` 存在地牢、浮岛、水域规避等独立位置修正。`3145–3167` 将角色根节点直接放置到计算位置，脚圈额外抬高约 0.04m。

`world/HeroicMiniatureSculptor3D.js:8865` 的 `buildCharacter` 实测基础法师、战士模型包围盒下界均接近 0，多体型换装样例也接近 0。

因此当前主要问题集中在支撑高度与移动约束。仍需单独校准鞋底、姿态和挂件带来的局部偏差。

建议参数：

| 参数 | 标准体型初值 |
|---|---:|
| 胶囊半径 | 0.30m |
| 身体碰撞高度 | 1.75m |
| 最大上台阶 | 0.30m |
| 最大向下吸附 | 0.35m |
| 最大自然坡度 | 42° |
| 碰撞安全间隙 | 0.015m |
| 静止脚底允许误差 | ≤0.015m |
| 行走脚底允许误差 | ≤0.03m |

现有 `NavGrid3D` 的 `maxStep=0.8` 对标准步行过于宽松。普通步行、攀爬和骑乘应采用不同的移动能力配置。

物理根立即贴合支撑面，视觉骨盆对小台阶做 60–100ms 平滑。禁止直接平滑物理根导致连续数帧沉入地形。

**验收标准**

- 默认种子复跑原始 145 个有效采样点，高度误差全部 ≤1cm。
- 额外覆盖至少 20 个种子、10,000 个有效采样点。
- 同一 XZ 的桥下、桥上、室内二楼分别保持正确支撑层。
- 无有效支撑时进入下落、游泳或阻挡状态，禁止瞬移至最高层。
- 30/60/120 FPS 回放的最终楼层一致。

---

## 2.2 建筑、墙体、门洞、家具与多层剖切

### 2.2.1 源码证据与问题定位

| 文件 | 定位 | 现有实现与风险 |
|---|---|---|
| `world/MacroWorldGraph.js` | 9830–9850 `isBlockedByWall` | 线性查询 `collisionBoxes`，带部分特制教堂门洞 |
| `world/ProceduralKingdomsAndSettlements3D.js` | 3483–3604 | 已导出身体高度约 0.25–2.75m 范围内的二维 AABB |
| 同上 | 12784、16981–17019 | 旋转转换与碰撞盒聚合 |
| 同上 | 23519–23531 `queryWalkableFloorY` | 选择命中矩形中的最高楼面 |
| `world/RoadsideAndScenicArchitecture3D.js` | 10719–10740 | 逆向旋转后查询楼面 |
| `systems/LeasablePremisesAndShopkeeping3D.js` | 2904、2949–3007 | 家具摆放校验及网格管理 |
| `dungeons/ProceduralAincradLabyrinth3D.js` | 21018、21049 | 地牢已有约 0.32m 半径判断 |
| `main.js` | 10512–10547 | 路径位置直接插值 |
| 同上 | 10560–10571 | 强制移动主要更新表现位置 |

建筑已有部分碰撞数据，缺陷集中在**不同建筑系统的碰撞表示、通行半径和运动求解不一致**。

截图 03 可见街道植被与建筑环境交叠风险。截图 05 的左侧墙体大面积遮挡观察区域。截图 15 仍有剖切残留，且 `main.js:23908–23920` 对展示场景进行了手动剖切，不能据此确认普通游戏过程中的自动剖切已经闭环。

### 2.2.2 P0：统一建筑碰撞导出

建筑生成器应同时输出渲染对象、碰撞形状、支撑面和室内区域。

```ts
interface BuildingPhysics {
  buildingId: number;
  transform: Matrix4;
  colliders: Collider[];
  floors: SurfaceSpan[];
  rooms: RoomVolume[];
  portals: Portal[];
  revision: number;
}

interface Portal {
  fromRoom: number;
  toRoom: number;
  center: Vector3;
  normal: Vector3;
  width: number;
  height: number;
  thresholdY: number;
  doorState: 'open' | 'closed' | 'locked';
}
```

轴对齐墙体使用 AABB，旋转建筑使用 OBB。粗筛使用世界空间 AABB，精筛将角色运动转换至建筑局部坐标。

禁止直接使用旋转后整个模型的世界包围盒作为实体墙，否则会封死斜向门洞与建筑边角。

### 2.2.3 门洞净宽与角色半径

门洞可通过条件：

```js
const requiredWidth = 2 * radius + 2 * skin + 0.08;
const requiredHeight = capsuleHeight + 0.08;

const passable =
  portal.width >= requiredWidth &&
  portal.height >= requiredHeight &&
  portal.doorState === 'open';
```

标准角色半径 0.30m、skin 0.015m，最低净宽约 0.71m。

建议建筑资产规范：

- 普通单人门净宽 ≥0.95m。
- 主要城镇入口 ≥1.40m。
- 骑乘入口按实际坐骑碰撞体重新计算。
- 门框拆成左右立柱、上横梁、门扇四个碰撞体。
- 门扇开合时更新动态碰撞与导航 Portal。
- 身高超过净空的角色触发明确的弯腰、下马或不可进入提示。

### 2.2.4 P0：Capsule Sweep & Slide

以运动学胶囊替换路径插值后直接赋值。

```js
function moveCapsule(actor, delta, world) {
  let remaining = delta.clone();

  for (let i = 0; i < 4; i++) {
    if (remaining.lengthSq() < 1e-8) break;

    const hit = world.sweepCapsule(
      actor.capsule,
      remaining,
      actor.mask
    );

    if (!hit) {
      actor.translate(remaining);
      break;
    }

    const t = Math.max(
      0, hit.toi - actor.skin / remaining.length()
    );

    actor.translateScaled(remaining, t);
    remaining.multiplyScalar(1 - t);

    if (tryStepUp(actor, remaining, hit, world)) {
      return;
    }

    const inward = remaining.dot(hit.normal);

    if (inward < 0) {
      remaining.addScaledVector(hit.normal, -inward);
    }
  }

  resolveGround(actor, world);
}
```

实际热路径使用预分配向量，禁止每帧 `clone()`。

算法顺序：

1. 空间哈希查询当前胶囊与目标胶囊的联合 AABB。
2. 对候选体执行连续扫掠，取最早碰撞时间 TOI。
3. 移动至安全接触距离。
4. 剩余速度投影到墙面切平面。
5. 双墙夹角按交线限制移动，三面封闭停止。
6. 台阶依次执行向上净空、向前扫掠、向下落地三次测试。
7. 起始已重叠时先进行有限次数最小平移修正。

**禁止**以缩小角色半径、增大吸附高度、碰撞失败后直接写目标坐标等方式绕过检测。

### 2.2.5 家具与 BG3 式室内剖切

家具摆放成功时，`placeFurnishing` 必须作为一次事务同步更新：

```text
家具占据网格
→ 动态碰撞体
→ 座位/工作台交互锚点
→ 局部导航版本
→ 室内可达性
```

柜子、床、桌子导出实体碰撞。地毯默认只提供视觉层。椅子保留实体与可预约座位的独立定义。

`engine/SceneRenderer3D.js:2838–2856、2938–2965` 存在遍历场景的墙体处理路径。建议改为房间级索引：

```ts
interface RoomVolume {
  roomId: number;
  floorId: number;
  bounds: OBB;
  roofIds: number[];
  wallIds: number[];
  adjacentPortals: number[];
}
```

触发规则：

- 角色进入房间并稳定 100ms 后隐藏所属屋顶。
- 高于当前楼层的结构按楼层组剖切。
- 沿镜头至角色头部、胸部、脚部采样遮挡墙面。
- 只淡化真正阻挡视线的墙段。
- 退出边界增加 0.20m 滞回，恢复时间约 150ms。
- 优先采用屏幕空间抖动裁剪，避免大面积透明排序。
- 剖切状态只改变视觉可见性，碰撞、导航、交互保持有效。

**验收标准**

- 以 0.5–12m/s 穿越标准门洞、斜墙、墙角和薄墙，各回放 1,000 次，零穿墙。
- 门关闭后路径即时失效，角色不能沿旧路径穿门。
- 家具移动、撤销、读档后的碰撞一致。
- 同一建筑连续上下楼 100 次，零跨层吸附、零错误屋顶残留。

---

## 2.3 高难度核心专项：17 种族 × 7 部位 × 140 款时装防穿模

### 2.3.1 真实构造与现有修正链路

| 文件 | 精确定位 | 关键实现 |
|---|---|---|
| `world/HeroicMiniatureSculptor3D.js` | 63 | 骨架体素单位 `.036` |
| 同上 | 8865 `buildCharacter` | 英雄模型构造 |
| 同上 | 9109–9120 | Root 非均匀缩放 |
| 同上 | 9133–9205 | 躯干、披风、头部、握持、腿部 Pivot |
| 同上 | 12712–12802 | 乐器背负、左右手挂接与硬编码偏移 |
| 同上 | 12841–12990 | V19 外观、服饰与乐器应用 |
| 同上 | 12882–12909 | 调整角色比例及缩放 |
| 同上 | 12941 | 隐藏部分披风 |
| 同上 | 13019、13093、13167 | 种族壳层、裙摆、衣尾修正 |
| 同上 | 13239、13336–13406 | 关节间隙校准及分件缩放 |
| `systems/CharacterCreationAndFaceMorph3D.js` | 114–120、234–252 | 头部 `.022`、身体 `.028`、17 种族、体型滑条 |
| 同上 | 484–540 `normalizeMorphSpec` | 外观参数归一化 |
| `systems/WardrobeFashionAndDyeSystem3D.js` | 45–51、127 | 骨架 `.036`、衣服 `.030`、七槽 |
| 同上 | 2287–2288 | 每槽 20 款，共 140 款 |
| 同上 | 2651–2728 `mountOutfitOnHeroicRig3D` | 挂接、移除旧衣、缺失 Pivot 回退 |
| `systems/BardicMusicAndInstruments3D.js` | 215、378–631、1140–1150、3284–3327 | 乐器握持元数据与独立 Socket 挂接 |

当前已有不少局部穿模修正。但这些修正分布在模型生成、装扮应用、角色更新、乐器系统和姿态校准等多个阶段。

尤其需要治理以下四点：

1. 同一角色并存 `.022/.028/.030/.036` 多种建模单位。
2. Root 非均匀缩放后不同部件仍可能重复做局部比例补偿。
3. 衣服缺失挂点时回退到 torso，可能产生错误附着。
4. 乐器系统与角色雕塑系统均具备挂接能力，存在双重变换风险。

#### 实测多体型构造

七槽各选首件，加 `oak_lute`，默认身体配置。

| 种族与滑条 | Root Scale XYZ | Mesh | 三角面 | 包围盒高度 |
|---|---|---:|---:|---:|
| gnome × 0.88 | 0.6006 / 0.6600 / 0.6138 | 18 | 24,906 | 1.5123m |
| human × 1.00 | 0.9100 / 1.0000 / 0.9300 | 18 | 24,810 | 2.2914m |
| goliath × 1.14 | 1.1619 / 1.2768 / 1.1874 | 18 | 24,810 | 2.9257m |

实际极端 Y 缩放达到 **1.2768**。三组模型最低点均接近 0。包围盒包含头饰、附属物，不能直接用作角色物理身高。

---

### 2.3.2 P0：体型归一化与唯一骨架契约

所有种族、身体、时装先转换至统一的标准角色局部坐标空间。

```ts
interface BodyProfile {
  raceId: string;
  stature: number;
  shoulderWidth: number;
  chestDepth: number;
  waistWidth: number;
  hipWidth: number;
  armLength: number;
  legLength: number;
  headScale: number;
  footPlaneY: number;
}

interface RigDefinition {
  version: number;
  bindPose: Map<string, Matrix4>;
  sockets: Map<string, Matrix4>;
  regions: Map<string, BodyRegion>;
  bodyProfile: BodyProfile;
}
```

建议标准挂点：

```text
root / pelvis / spine / chest / neck / head
shoulder.L/R / upperArm.L/R / forearm.L/R
hand.L/R / grip.L/R
thigh.L/R / shin.L/R / foot.L/R
back.high / back.low / belt.L/R / cape.root
```

变换顺序固定：

```text
资产原生单位转换
→ 标准 Bind Pose
→ BodyProfile 局部形变
→ 服装贴合
→ 骨骼动作
→ Socket 挂接
→ 世界变换
```

不得让角色 Root、装备 Root 和挂点同时重复应用种族倍率。

旧 `.030` 服装与 `.036` 骨架的转换必须先确认资产坐标是否已经在构造函数中换算。禁止对已输出米制坐标的 Mesh 再乘一次单位比。

### 2.3.3 P1：服装分级壳层 Shell Offset

现有统一 XYZ 放大会导致衣袖、肩部、胯部和领口同时偏移。建议按身体区域计算独立外扩距离。

| 层级 | 类型 | 建议初始间距 |
|---|---|---:|
| L0 | 身体、皮肤 | 0 |
| L1 | 内衬、贴身衣物 | 0.008–0.015m |
| L2 | 长袍、外衣、裤装 | 0.018–0.030m |
| L3 | 厚外套、硬质装饰 | 0.030–0.050m |
| L4 | 披风、背负物 | 0.050–0.090m |

值以标准体型为参考。按局部身体尺寸和体素分辨率调整，不能对所有种族直接采用相同世界偏移。

每个身体区域构建有符号距离场 SDF，或使用胶囊、椭球和局部体素占据场近似。

```js
function fitVertex(vertex, bodySDF, clearance) {
  const distance = bodySDF.sample(vertex);

  if (distance >= clearance) return;

  const normal = bodySDF.gradient(vertex).normalize();

  vertex.addScaledVector(
    normal,
    Math.min(clearance - distance, 0.04)
  );
}
```

实施要求：

- 在中性 Bind Pose 下完成基础贴合。
- 使用相邻顶点约束防止局部尖刺。
- 微体素服饰优先在占据格层面做形态学膨胀，再重新生成外表面。
- 领口、袖口和裙摆使用独立边界约束，禁止自动封口。
- 超过允许形变量时标记资产不兼容，进入人工资产修正队列。

**性能红线：完整 SDF 拟合只能在生成、换装或缓存缺失时执行。禁止对所有 NPC 每帧重新计算。**

### 2.3.4 P1：Body Mask Culling 底层身体遮罩

仅靠向外放大衣服无法解决弯腰、抬臂、屈膝时身体露出的根因。

为每件服装增加覆盖元数据：

```ts
interface GarmentDefinition {
  id: string;
  slot: string;
  layer: number;
  requiredBones: string[];
  coverageMask: Uint32Array;
  preserveMask: Uint32Array;
  clearanceByRegion: Record<string, number>;
  incompatibleTags: string[];
}
```

身体体素按区域编号：

```text
CHEST / BACK / ABDOMEN / PELVIS
UPPER_ARM_L/R / FOREARM_L/R
THIGH_L/R / SHIN_L/R
NECK / HAND_L/R / FOOT_L/R
```

遮罩生成：

```js
hiddenMask.fill(0);

for (const garment of equipped) {
  unionInto(hiddenMask, garment.coverageMask);
}

subtractFrom(hiddenMask, protectedJointMask);
subtractFrom(hiddenMask, exposedSkinMask);
```

具体约束：

1. 完全覆盖的躯干、腿部内部体素直接剔除。
2. 领口、袖口、手腕、脚踝保留至少一圈重叠带。
3. 肩、肘、膝等关节按动作极限姿态验证遮罩。
4. 透明材质、镂空服饰不得直接套用整块区域遮罩。
5. 换装、卸装、裸体基础模型恢复均从不可变基础身体重新派生。
6. 缓存键包含 `raceId + morphHash + garmentIds + rigVersion`。单纯染色复用几何。

截图 04 的面部比例、截图 05 的衣饰表现，应增加中性背景、正侧背三视图和关节近景验收，避免场景遮挡掩盖衣服穿体。

### 2.3.5 左右手、乐器、背负与披风 Socket 矩阵规范

统一挂接公式：

\[
W_{item}=W_{bone}\times L_{socket}\times L_{grip}^{-1}
\]

若道具实际父节点为 `parent`：

\[
L_{item}=W_{parent}^{-1}\times W_{item}
\]

```js
itemLocal
  .copy(parent.matrixWorld)
  .invert()
  .multiply(bone.matrixWorld)
  .multiply(socketLocal)
  .multiply(inverseGripLocal);
```

所有握持物及乐器必须提供：

```ts
interface AttachmentProfile {
  primarySocket: string;
  primaryGrip: Matrix4;
  secondaryGrip?: Matrix4;
  stowSocket?: string;
  stowGrip?: Matrix4;
  clearanceShapes: Collider[];
  exclusiveChannels: string[];
}
```

双手交互使用主手确定道具姿态，副手通过两段 IK 接近第二挂点。约束肘部极限和肩部最大伸展，防止手臂反折。

非均匀 Root 缩放可能产生剪切。挂点需要显式定义是否继承缩放，刚性道具优先从标准化正交骨架变换取旋转及位置，避免对带剪切矩阵盲目 `decompose()`。

披风与背负物增加互斥通道：

- `BACK_CENTER`
- `BACK_LEFT`
- `BACK_RIGHT`
- `CAPE_VOLUME`

冲突时按资产定义调整背负位、切换收束披风或隐藏明确允许隐藏的局部。禁止在两个系统中分别挂接同一道具。

### 2.3.6 自动化换装与姿态验收

新增建议测试 `tests/geometry/garmentFit.test.js`。

```js
for (const race of races17) {
  for (const stature of [0.88, 1, 1.14]) {
    for (const garment of garments140) {
      buildRig(race, stature);
      equip(garment);

      for (const pose of criticalPoses) {
        applyPose(pose);
        validateBodyCoverage();
        validateAttachmentMatrices();
        validateGarmentPenetration();
      }
    }
  }
}
```

基础单件覆盖 **17 × 3 × 140 = 7,140 组**。

七槽全排列达 `20⁷=12.8亿` 套，日常 CI 采用两两组合覆盖、固定极端套装和随机种子回归。离线夜间测试覆盖 42 动作关键帧。

验收红线：

- 缺失必需骨骼、无效 Socket、NaN 矩阵均为 0。
- 静态可见皮肤穿出服装深度 ≤3mm。
- 动态可见穿透深度 ≤8mm，极端姿态须附人工复核图。
- 手部与乐器握点误差 ≤15mm。
- 连续换装 500 次，附属节点数量不持续增长。
- 换装后身体遮罩与卸装恢复完全一致。

---

## 2.4 42 项动作与实体交互的统一对齐协议

### 2.4.1 P0：动作名称、调用签名与参数传递已经断连

`world/HeroicMiniatureSculptor3D.js`：

| 行号 | 实现 |
|---|---|
| 10320–10716 | 42 项动作注册及姿态定义 |
| 10815–10825 | 未知动作 ID 可原样返回 |
| 11325–12411 | 从中性姿态生成动作 |
| 12475–12503 | `transitionTo(nextActionId, options={})`、`update(dt,timeSec,params)` |

`main.js:20320–20342` 使用：

```js
transitionTo(actionId, 0.22, params)
```

实际签名第二参数要求选项对象。调用异常还可能被吞掉并返回成功。`main.js:22027–22043` 的 Blender 更新没有继续传递完整姿态参数。

前序实测以下六个 ID 均未命中 42 项注册表，在 `t=0.5` 得到相同的中性姿态数据。

| 当前调用 ID | 应对接注册动作 |
|---|---|
| `steering_ship_helm` | `ship_steer_wheel` |
| `feeding_pet_crouch` | `crouch_pet_and_feed_animal` |
| `admiring_new_outfit` | 缺失，需要新增或显式取消 |
| `playing_harp_guzheng` | `playing_harp_glockenspiel`，需核对资产语义 |
| `playing_frame_drum` | `tapping_tambourine_dance`，需核对资产语义 |
| `playing_violin_fiddle` | `playing_fiddle_morin_bow` |

调用来源集中在 `main.js:20314、21104、21278、21357、21552–21566`。

这会造成玩家看似进入某项交互，角色实际仍站在原地，双手、骨盆、道具与目标实体完全无法对齐。

### 2.4.2 P0：统一 Interaction Socket

`main.js:20847–20863` 存在座位硬编码偏移 `x-1.15、z+0.35`。而 `systems/TablewareAndDiningPlating3D.js:2699、2731–2827` 已提供座位锚点等数据。

建议所有交互对象导出：

```ts
interface InteractionSocket {
  id: string;
  entityId: string;
  floorId: number;
  actionId: string;

  approachLocal: Matrix4;
  contactLocal: Matrix4;
  exitLocal: Matrix4;

  actorAnchor: string;
  handTargets?: Record<string, Matrix4>;

  approachRadius: number;
  facingTolerance: number;
  alignDuration: number;

  occupancy: 'free' | 'reserved' | 'occupied';
  occupantId?: string;
  revision: number;
}
```

统一状态机：

```text
Idle
 → Reserve
 → NavigateToApproach
 → ValidateClearance
 → AlignTween
 → PoseBlend
 → Active
 → Release
 → SafeExit
 → Idle
```

任一阶段失败进入 `Cancel → Release → SafeExit`。所有预约必须支持实体销毁、存档切换、对话打断、战斗打断和重复取消。

### 2.4.3 Align Tween + Pose Clamp

接触根变换：

\[
W_{actor}=W_{entity}\times L_{contact}\times L_{actorAnchor}^{-1}
\]

角色锚点使用相应动作的已校准接触姿态，避免以站姿骨盆高度对齐坐姿。

```js
const u = Math.min(1, elapsed / duration);
const t = u * u * (3 - 2 * u);

desiredPosition.lerpVectors(start, target, t);
desiredRotation.slerpQuaternions(q0, q1, t);

const result = moveCapsuleTo(desiredPosition);

if (result.blocked && result.error > 0.03) {
  cancelInteraction("ALIGN_BLOCKED");
}
```

建议初值：

- 对齐距离 ≤0.60m，超出时先完成寻路。
- 朝向误差 ≤5°。
- 对齐时长 0.18–0.35s。
- 最终接触位置误差 ≤2cm。
- 姿态混合时长 0.15–0.25s。
- IK 目标超过四肢可达范围时重新选择锚点。
- 交互只允许对指定接触部件执行局部碰撞豁免。

### 2.4.4 各实体专项处理

| 交互 | 源码定位 | 必须落地的接触约束 |
|---|---|---|
| 入座用餐 | `main.js:20847–20917`，餐桌系统 2699、2731–2827 | 椅面对应骨盆，双脚贴地，餐盘绑定桌面 |
| 躺床 | `HeroicMiniatureSculptor3D.js:10320–10716、11325–12411` | 床面、头枕、骨盆三点约束，起身检查床侧净空 |
| 高炉 | `main.js:20929、20948–20955` | 操作面、双手目标、身体安全距离 |
| 炼药 | `main.js:20975` | 研钵、容器、手部动作接触点 |
| 抚宠、剪毛 | `main.js:21014、21357` | 根据动物实时肩高和头部位置调整蹲姿 |
| 挖矿 | `main.js:21071–21091` | 采集面法线、接近点、动作接触帧统一 |
| 掌舵 | `main.js:21919–21944` | 舵手站位、船体局部朝向、双手挂点 |
| 骑乘 | `world/FloatingIslandsAndMounts3D.js:10047、10105–10117` | 鞍座、骨盆、脚部及骑乘碰撞体 |

#### 骑马、驮驴专项

`world/FloatingIslandsAndMounts3D.js:8683` 继承 `systems/MountingAndAerialFlight3D.js:5755` 的骑乘实现。现有 `saddleAnchor.add` 和 `baseHipY * scale + seatOff` 已具备局部座位校准基础。

建议将其收敛为：

```text
MountRoot
 ├── MountCollider
 ├── AnimatedBody
 │    └── SaddleSocket
 │         └── RiderVisual
 └── DismountSockets[4]
```

骑乘期间坐骑独占世界移动。骑手视觉随鞍座变化，独立步行碰撞暂停。下马前对左右前后四个候选位置进行完整胶囊净空及支撑检测。

**验收标准**

42 个动作全部生成标准记录，在小、中、大三种体型下采样至少 21 个时间点。动作 ID 可解析率 100%，未知动作不得静默成功。每项交互完成、取消、打断后占用标记归零，无角色遗留在错误父节点下。

---

## 2.5 NPC、伴宠、船只与镜头防穿模

### 2.5.1 NPC 与伴宠：先修复重复更新，再调整避让

`world/CorrelatedNpcAndEnemyGenerator3D.js:2676、2964、3082、3285–3287` 已有滑墙与两轮空间胶囊分离。

更值得优先修复的是更新所有权。

- `world/FloatingIslandsAndMounts3D.js:11616–11676` 的 `stepEntourageSimulation` 内部更新随行及宠物。
- `main.js:10281、22077` 与 `world/UnifiedOpenWorldDirector.js:13278` 存在多处调用路径。
- `UnifiedOpenWorldDirector.js:12125–12134` 还涉及宠物重新绑定。
- `systems/PetCompanionsAndBonding3D.js:2403–2415` 存在独立宠物更新。
- `world/SmallCrittersAndDropReachability3D.js:2747–2761` 接收 `dt, context`，而 `main.js:22011` 传入 `elapsed+phase, dt, context`。

这些路径有造成同帧重复推进及时间参数错误的风险。尤其将累计时间传作增量，会使运动预测和碰撞步长失去意义。

#### P0：固定物理步与唯一更新所有权

```js
function stepEntity(entity, tickId, dt) {
  if (entity.lastPhysicsTick === tickId) {
    throw new Error("DUPLICATE_PHYSICS_TICK");
  }

  entity.lastPhysicsTick = tickId;
  entity.simulate(dt);
}
```

物理步长建议 `1/60s`，单渲染帧最多追赶 4 步。远距离 AI 决策可以降频，近距离实体碰撞保持固定步。

#### P1：空间哈希与局部避让

空间哈希单元初值 2m。按同一楼层或实际垂直区间重叠进行筛选，禁止桥上 NPC 将桥下玩家推走。

```js
const separation = rA + rB + margin;
const overlap = separation - distance;

if (overlap > 0) {
  correction.addScaledVector(
    normalAB,
    overlap * inverseMassShare
  );
}
```

- 使用预测位置提前 0.35–0.60s 检测迎面冲突。
- 玩家、剧情站位、静止交互单位设置更高通行优先级。
- 每步执行 2–3 次位置约束，修正位移仍经过墙体扫掠。
- 零距离重叠时按实体 ID 生成稳定分离方向。
- 门洞采用排队预约，防止双方反复横跳。

伴宠按玩家局部坐标分配左右后方槽位，间距 1.0–1.8m。狭窄道路切换单列。失联较远时寻找视野外安全导航点恢复，禁止直接传送至玩家脚下。

验收要求为 100 个动态单位通过街道和门洞，持续重叠深度超过 3cm 的情况不超过 0.2s。每个实体每物理 Tick 仅更新一次。

---

### 2.5.2 船只水线、岸礁、港口与栈桥

#### P0：控制数据与甲板挂点字段错配

`systems/MaritimeSeafaringAndShips3D.js`：

- `4047–4058` 接收 `throttle`、`rudderInput`、`targetHeadingYaw`。
- `4146–4203` 推进主要采样下一位置中心点。
- `4402–4418` 返回 `helmsmanPos`、`headingYaw`。

`main.js:21794–21803` 传递 `sailTrim`。前序模拟 W 输入虽然返回成功，实际 `throttle` 仍为 0.25。

`main.js:21919–21944` 读取 `deck.helm` 和 `headingRad`，与实际返回字段不匹配，存在回退到船中心加约 1.4m 的情况。

截图 09 可见船帆遮挡舵手及海面高亮白带。应将掌舵站位、甲板挂点、船体运动和观察镜头共同验收。

#### P1：船体连续扫掠与水深判定

```ts
interface HullProfile {
  length: number;
  beam: number;
  draft: number;
  waterlineLocalY: number;
  footprint: Vector2[];
  keelSamples: Vector3[];
  helmSocket: Matrix4;
  dockSockets: Matrix4[];
}
```

使用船首、船尾、左右船舷、龙骨中心等至少九个采样点。

```js
for (const point of hull.keelSamples) {
  const p = transformToWorld(point, proposedPose);

  const depth =
    sampleWaterSurface(p.x, p.z) -
    sampleSeabed(p.x, p.z);

  if (depth < hull.draft + 0.25) {
    rejectOrSlideHull();
  }
}
```

进一步要求：

- 采样覆盖平移和旋转经过的完整船体范围。
- 岸礁、码头立柱使用船体凸包与障碍物连续碰撞。
- 船底与海床保留建议 0.25m 安全余量。
- 波浪起伏限制在视觉层，低频浮力姿态独立滤波。
- 甲板角色使用船体局部支撑面，禁止每帧重新吸附到世界海面。
- 靠泊通过 `DockSocket × inverse(ShipDockSocket)` 计算目标姿态。
- 靠泊前检查船体、码头和下船胶囊的完整净空。

验收覆盖正向撞岸、倒船、急转、侧向贴靠栈桥、低水深航行和连续上下船。不得出现船中心仍在海中而船首已经进入陆地的情况。

---

### 2.5.3 第三人称、过肩对话与战术镜头

#### P0：已有遮挡接口未正确接入

| 文件 | 行号 | 问题 |
|---|---|---|
| `systems/InteractiveNpcDialogueDirector.js` | 1983–2112、2870–2874 | 已具备 AABB、`raycastDistanceFn`、`sampleTerrainHeightFn` 候选镜头能力 |
| `main.js` | 20731–20758 | 调用未传入相应碰撞查询能力 |
| 同上 | 20762–20779 | 对话聚焦距离 2.2–8.5，俯仰 0.16–0.65 |
| `engine/SceneRenderer3D.js` | 1091–1094、1191–1200 | 通用镜头最小距离 6.5，俯仰限制 24°–62° |
| 同上 | 1415–1427 | 球坐标直接计算镜头位置 |
| 同上 | 3277、3312 | 已有局部战术射线能力 |
| 同上 | 3488、3545、3555 | 存在战术镜头更新路径 |
| `main.js` | 22060 | 进一步更新战术镜头 |

对话预期近景与通用镜头距离限制存在明显契约冲突。截图 14 的玩家后背遮挡 NPC、截图 05 的墙体占据画面，以及截图 07 前景角色遮挡乐器演奏，均应作为镜头回归基准。

### 2.5.4 Spring Arm + Sphere Sweep + Near Plane Guard

镜头统一根据观察目标计算理想位置，再通过体积扫掠求出安全位置。

```js
const target = actor.eyeAnchorWorld;
const offset = getDesiredCameraOffset(profile);
const desired = target.clone().add(offset);

const hit = spatialWorld.sweepSphere(
  target,
  desired,
  cameraRadius,
  CAMERA_BLOCKERS
);

const safeDistance = hit
  ? Math.max(0, hit.distance - 0.08)
  : offset.length();
```

镜头碰撞向内立即收缩，向外使用约 0.15–0.25s 阻尼恢复。最小观察距离属于构图偏好，不能强制覆盖物理安全距离。

#### 近裁剪面安全

仅使用中心射线无法防止近裁剪面左右边角穿墙。

透视相机：

```js
const halfH = near * Math.tan(fovRad * 0.5);
const halfW = halfH * aspect;

const cameraRadius =
  Math.sqrt(halfW * halfW + halfH * halfH) + 0.03;
```

同时检测近裁面中心与四角，确认地形、门框、斜墙和屋顶不会进入可见区域。起点已在障碍物内部时执行脱离求解或切换候选机位。

| 镜头模式 | 建议距离 | 碰撞策略 |
|---|---:|---|
| 探索第三人称 | 3.0–8.0m | 球扫、地形净空、角色淡出 |
| 过肩对话 | 1.4–3.8m | 双人脸部可见性、左右肩候选 |
| 战术俯视 | 6–28m | 楼层剖切、观察射线、地形约束 |
| 骑乘 | 4.0–10m | 根据坐骑高度调整观察点 |
| 航海 | 按船长变化 | 船帆遮挡检测与偏肩机位 |

对话候选机位至少生成左肩、右肩、侧前方、较高俯视四组。

```js
score =
  npcFaceVisibility * 0.45 +
  playerFaceVisibility * 0.15 +
  compositionQuality * 0.20 +
  cameraClearance * 0.15 +
  continuity * 0.05;
```

存在实体穿透的机位直接淘汰。连续对话保留当前机位，只有遮挡明显恶化时切换，避免频繁跳轴。

**验收标准**

- 360° 环绕墙角、室内、桥下、山坡，各采样 360 个角度。
- 镜头体积与实体墙面穿透次数为 0。
- 近裁面四角与地形保持安全间隙。
- 对话主要说话者脸部在可行机位下可见率 ≥95%。
- 剖切恢复后无永久消失墙体，无透明状态污染。
- 战术镜头每帧只执行一次最终位置提交。

---

## 2.6 全链路验收与不可破坏的不变量

| 回归套件 | 最低覆盖量 | 合格红线 |
|---|---:|---|
| 地形与支撑面 | 20 种子、10,000 点 | 网格与支撑高度误差 ≤1cm |
| 建筑与门洞 | 1,000 次连续扫掠 | 零穿墙、零错误跨层 |
| 多体型时装 | 7,140 基础组合 | 零缺失挂点、零无效矩阵 |
| 动作姿态 | 42 动作 × 3 体型 × 21 帧 | 注册命中率 100% |
| 交互预约 | 每类至少 100 次取消与完成 | 零占用残留 |
| NPC 与宠物 | 100 个近场单位 | 零重复物理 Tick |
| 航海靠泊 | 至少 100 条典型轨迹 | 零船体穿岸、零错误甲板吸附 |
| 镜头 | 多模式、多场景 360° 环绕 | 零实体穿透 |
| 性能 | 同机同种子固定回放 | 近场物理与避让 P95 合计目标 ≤2ms |

### 工程红线

1. **地形建网与支撑面必须共享最终几何结果。**
2. **角色世界位置只能由物理控制器提交。**
3. **导航可达性必须考虑角色半径、净空和楼层。**
4. **服装、身体以及挂件只能经过一次明确的比例转换。**
5. **动作成功必须以注册命中和实际姿态执行为依据。**
6. **每个动态实体每个物理 Tick 只有一个更新所有者。**
7. **剖切只改变视觉表现，禁止同步删除实体碰撞。**
8. **换装、切场景、卸载 Chunk 必须释放所属资源并注销空间索引。**
9. **禁止通过全场景逐帧 Raycast、逐帧全身 SDF 重建来修复穿模。**
10. **任何局部偏移修正都必须进入可复现的资产配置或标定数据。**

最终目标是使地形、角色、建筑、服饰、交互和镜头共享同一套可查询、可验证的空间约束，让后续新增种族、建筑、服装和动作能够自然继承防穿模能力。

---

# 第三部分：模块实现深度审计与重构方案（上：控制、时间、入口与存取档）

> **审计基线**：V19，Git `1f9604198cf0042491d91e7c4d5693892a1ef40e`。源码路径默认相对于 `src/`。以下区分源码事实、前序真实模块测试结果、截图观察与建议施工参数。

---

## 3.1 角色控制与镜头交互系统重构

### 3.1.1 P0：角色控制为什么如此怪异

当前控制系统最严重的问题，是角色移动、镜头操作、战斗指令、扩展功能快捷键、HUD 和弹窗分别处理输入，缺少统一的输入解释权与状态仲裁。

#### A. WASD 实际承担了镜头移动职责，同时被其他功能占用

| 文件 | 行号 | 当前行为与冲突 |
|---|---|---|
| `engine/SceneRenderer3D.js` | 1099–1100、1318–1355 | WASD 平移镜头，Q/E 旋转镜头 |
| 同上 | 1390–1391 | 镜头旋转状态更新 |
| 同上 | 1440–1453、1468–1475 | 左键拖动、右键轨道旋转及模式操作 |
| `main.js` | 6964–7113 | 注册大量游戏功能快捷键 |
| 同上 | 7116–7241 | 点击地面、战斗移动、目标操作 |
| 同上 | 10154–10180 | 手柄直接操作角色 Mesh |
| 同上 | 21486 | O 键模式切换 |
| 同上 | 22048–22070 | 战术模式按键与镜头更新 |
| `ui/DiegeticHudController.js` | 6837–6965 | HUD 再次解释大量快捷键 |
| `ui/InteractiveDialogueModalUI.js` | 982–996 | 对话弹窗独立监听键盘 |

玩家进入世界后自然会尝试用 W 前进，但当前 W 同时涉及镜头平移及天气操作，E 又同时出现在镜头旋转和遭遇功能中。

这种实现导致至少三种认知冲突：

1. 玩家期望移动角色，实际移动观察中心。
2. 玩家旋转镜头，可能同时触发其他玩法功能。
3. 玩家使用点击寻路后，键盘和手柄没有共同的移动意图与取消机制。

#### B. 快捷键冲突已经达到必须整体重整的程度

| 键位 | `main.js` 行为 | HUD / 渲染器行为 | 风险 |
|---|---|---|---|
| W | 天气切换相关逻辑 | 镜头前移 | 基础移动键被调试性质功能占用 |
| Shift+W | 天气面板 | 继承 W 输入风险 | 无法形成稳定冲刺语义 |
| E | 遭遇功能 | 镜头旋转 | 玩家操作镜头可能改变世界状态 |
| B | 音乐相关 | 坐骑相关 | 同键不同系统 |
| Shift+B | 马厩相关 | B 的普通操作可能参与处理 | 修饰键冲突 |
| V | 骑乘 | 乐器 | 直接语义冲突 |
| F | 多条功能分支 | 通用交互 | 同一次操作可能触发不同功能 |
| O | 模式切换 | 渲染器也存在独立切换 | 重复切换风险 |
| N、Shift+T | 昼夜操作 | 与 HUD 快捷操作并存 | 非预期改变游戏时间 |
| F3 | 性能相关操作 | 优化器另有监听 | 重复响应风险 |

主要定位：

- `main.js:6964–7113`
- `ui/DiegeticHudController.js:6837–6965`
- `engine/PerformanceAndCullingOptimizer3D.js:1914–1934`

此外，G、T、K、U、H 等键也存在多个功能域的重复解释。

**施工红线：发布版本必须将天气、日夜强制切换、展示场景和性能调试功能移出普通玩家键位。**

#### C. 点击寻路、战斗移动与交互存在逻辑穿透

`main.js:6679–6789` 同时处理鼠标移动、战斗射线拾取、路径预览及鼠标释放。战斗移动预览涉及 A*，存在高频指针移动驱动路径计算的问题。

`main.js:7116–7241` 进入点击移动逻辑，其中 `7213` 附近调用战斗移动规则后，表现层没有充分遵守规则层的实际移动结果。

`rules/DnD5eCombatAndSpells.js:5331–5406` 的 `moveCombatant` 已承担战斗移动判定，但表现层与规则层存在以下契约错配：

- 规则移动失败或被截停后，视觉移动仍可能继续。
- UI 使用 `remainingMovement`、`moveBudget` 等字段。
- 规则实际维护 `moveRemaining`。

结果是玩家看到的可移动范围、实际剩余移动量、角色最终位置可能不一致。

`main.js:7315–7326` 更严重，交互路径失败后仍存在继续触发交互的执行路径。

直接后果包括：

- 隔墙点击 NPC 仍可能进入对话。
- 无法靠近的设施仍可能产生操作结果。
- 路径指示、角色站位与交互动画相互脱节。

#### D. 手柄控制存在实际朝向计算错误

`main.js:10154–10180` 的手柄路径先修改 Mesh 位置，再利用目标位置与当前位置的差计算方向。

当两者已经相等时，方向差退化为零，导致朝向更新异常。同时手柄移动没有完整取消此前的点击路径。

修复要求是先计算运动意图，经碰撞控制器得到真实位移，再通过真实位移计算朝向。

```js
const oldX = actor.position.x;
const oldZ = actor.position.z;

motor.move(desiredVelocity, dt);

const dx = actor.position.x - oldX;
const dz = actor.position.z - oldZ;

if (dx * dx + dz * dz > 1e-8) {
  actor.targetYaw = Math.atan2(dx, dz);
}
```

`world/HeroicMiniatureSculptor3D.js:9813` 已使用 `atan2(dx,dz)` 对应的朝向约定，应保持模型正前方向一致。

---

### 3.1.2 P0：建立唯一输入上下文栈 InputContextStack

建议新增：

```text
src/input/
├── InputRouter.js
├── InputContextStack.js
├── ActionBindings.js
├── PointerGestureResolver.js
├── GamepadAdapter.js
└── InteractionTargetResolver.js

src/controllers/
├── PlayerMovementController.js
├── CameraOrbitController.js
├── ClickNavigationController.js
└── ApproachInteractionController.js
```

浏览器事件、手柄轮询、Steam Deck 输入最终统一转换为语义动作：

```ts
interface GameAction {
  id: string;
  phase: 'pressed' | 'held' | 'released';
  device: 'keyboard' | 'mouse' | 'gamepad';
  value: number;
  axisX?: number;
  axisY?: number;
  timestamp: number;
}
```

游戏模块只能消费语义动作。禁止后续新模块自行注册全局 `keydown`、`pointerup` 实现快捷键。

#### 输入上下文优先级

| 优先级 | Context | 可处理动作 | 默认阻断 |
|---:|---|---|---|
| 1000 | ModalUI | 弹窗操作、确认、返回 | 全部世界输入 |
| 900 | Cutscene / Dialogue | 对话选择、推进、跳过 | 移动、攻击、自由镜头 |
| 800 | CombatTargeting | 选目标、确认、取消、战术镜头 | 普通探索移动 |
| 750 | Combat | 回合操作、移动预算、技能选择 | 实时探索指令 |
| 700 | Vehicle / Ship | 油门、转舵、靠泊、离船 | 步行与骑乘 |
| 600 | Mounted | 骑乘、下马、坐骑操作 | 步行 |
| 100 | Exploration | WASD、点击移动、交互、镜头 | 无 |

```ts
interface InputContext {
  id: string;
  priority: number;
  blocking: boolean;
  handle(action: GameAction): boolean;
  onEnter?(): void;
  onExit?(): void;
}
```

核心分发：

```js
dispatch(action) {
  for (const ctx of this.activeContexts) {
    if (ctx.handle(action)) return true;
    if (ctx.blocking) return true;
  }

  return false;
}
```

设计要求：

- 上层模态未绑定某个按键时，仍能阻断底层世界输入。
- 按优先级排序，同级上下文按最近压入优先。
- 每个上下文返回独立 Token，关闭时按 Token 释放。
- ESC 每次只关闭最顶层可关闭界面。
- 文本输入、中文输入法合成期间禁用游戏快捷键。
- `keydown.repeat` 不得重复触发切换式功能。
- 每个物理按键记录按下时的消费上下文，防止释放时穿透至新模式。

#### 防卡键与焦点切换

以下事件统一调用 `resetTransientInput()`：

```js
window.addEventListener('blur', resetTransientInput);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) resetTransientInput();
});
```

清理范围包括：

```text
按下键集合
鼠标拖拽状态
Pointer Capture
手柄摇杆瞬时值
持续攻击 / 持续交互
未提交的点击动作
本帧移动意图
```

模态打开后禁止继续使用旧按键状态。关闭模态后要求重新按下移动键，避免玩家关闭背包后自动向前跑。

---

### 3.1.3 P0：主流 CRPG / ARPG 双模移动控制器

#### A. 视角相对 WASD

角色移动方向由镜头水平投影决定。

```js
camera.getWorldDirection(camForwardXZ);
camForwardXZ.y = 0;

if (camForwardXZ.lengthSq() > 1e-6) {
  camForwardXZ.normalize();
} else {
  camForwardXZ.copy(lastValidForward);
}

camRightXZ
  .crossVectors(camForwardXZ, WORLD_UP)
  .normalize();

moveDir
  .copy(camForwardXZ)
  .multiplyScalar(forwardAxis)
  .addScaledVector(camRightXZ, rightAxis);

if (moveDir.lengthSq() > 1) {
  moveDir.normalize();
}
```

俯视角接近垂直时使用上一帧有效水平朝向，避免归一化零向量引发方向跳变。

建议移动参数：

| 参数 | 标准初值 |
|---|---:|
| 慢走 | 1.65m/s |
| 常规移动 | 3.6m/s |
| 冲刺 | 5.6m/s |
| 加速度 | 24m/s² |
| 松键减速度 | 32m/s² |
| 最大转身角速度 | 720°/s |
| 普通朝向阻尼 | 0.08–0.12s |
| 手柄摇杆死区 | 0.16 |

使用真实 `dt` 或固定物理步计算加速度与朝向插值。禁止固定每帧移动距离。

```js
const alpha = 1 - Math.exp(-dt / turnTau);

actor.quaternion.slerp(
  desiredQuaternion,
  alpha
);
```

角色移动必须经过第二部分定义的 `KinematicCapsule`，Three.js Mesh 只接收最终物理姿态。

#### B. WASD 与点击寻路无缝接管

```ts
type MovementMode =
  | 'IDLE'
  | 'DIRECT'
  | 'NAVIGATING'
  | 'APPROACHING'
  | 'INTERACTING'
  | 'FORCED'
  | 'COMBAT';
```

切换规则：

| 事件 | 行为 |
|---|---|
| 点击地面 | 取消旧目标，生成新路径 |
| 按下 WASD | 同一物理 Tick 取消自动寻路并接管 |
| 手柄摇杆超过死区 | 与 WASD 相同 |
| 松开直接移动键 | 平滑减速，不恢复之前路径 |
| 点击 NPC / 设施 | 搜索可达交互站位 |
| ESC | 取消当前可取消的移动或目标选择 |
| 进入战斗 | 清除实时导航、锁定规则状态 |
| 被击退 / 强制位移 | 暂停普通输入，完成后重新判定 |

异步寻路使用请求版本号：

```js
const requestId = ++this.pathRequestId;
const result = await nav.findPath(request);

if (requestId !== this.pathRequestId) return;
if (request.worldId !== session.id) return;
if (result.navRevision !== nav.revision) return;

this.acceptPath(result);
```

玩家按下 WASD 时立即递增 `pathRequestId`，防止上一条异步路径稍后返回重新夺取角色控制。

#### C. 地面点击反馈

- 可达目标显示一个持续约 0.6s 的低饱和纹章地标。
- 探索路径仅短暂显示关键转折点。
- 战斗路径明确显示距离、剩余移动量与截断位置。
- 不可达目标显示红色断环与简短原因。
- 探索点击允许移动到最近可达边界。
- 交互目标不可达时不得自动执行交互。

路径预览最多 10–15Hz。只有目标导航格、角色起点或导航版本变化时才重新计算。

### 3.1.4 Approach-Then-Interact：统一自动靠近交互

当前需要清除 `main.js:7315–7326` 的失败后继续执行路径，以及 `main.js:21149–21157` 商店距离被强行限制到 4.2 以内的逻辑。

```ts
interface Interactable {
  id: string;
  kind: string;
  interactionRadius: number;
  requiresLineOfSight: boolean;
  requiredFacing?: number;
  sockets: InteractionSocket[];
  revision: number;
}
```

建议交互距离：

| 对象 | 默认最大距离 |
|---|---:|
| 拾取物 | 1.25m |
| 门、箱子 | 1.40m |
| 工作台 | 1.60m |
| NPC 对话 | 2.20m |
| 商人交易 | 2.20m |
| 坐骑、宠物 | 1.50m |

执行流程：

```text
拾取候选目标
→ 验证目标仍存在
→ 搜索可达 Interaction Socket
→ 生成路径
→ 自动靠近
→ 重新验证距离、楼层、视线与占用
→ 转身对齐
→ 执行一次交互
```

目标筛选优先处理明确命中的可交互对象。背景地面不得覆盖前景 NPC。墙后对象需要通过遮挡测试。

每次交互生成唯一 `interactionId`，避免 HUD 点击、世界点击、按键回调重复触发同一个结果。

---

### 3.1.5 镜头交互与默认键位规范

#### 镜头操作

| 操作 | 默认行为 |
|---|---|
| 左键单击 | 移动、选择、交互 |
| 左键拖动 | 战术模式框选或明确启用的平移 |
| 右键拖动 | 轨道旋转、调整俯仰 |
| 右键短按 | 取消当前目标或打开情境操作 |
| Q / E | 水平旋转镜头 |
| 滚轮 | 平滑缩放 |
| 中键拖动 | 自由平移观察中心 |
| Home | 回到当前角色 |
| O | 探索 / 战术视角切换 |

鼠标按下时记录起点。累计位移超过 5 CSS px 才进入拖拽，释放时不得再次产生点击。

建议轨道参数：

```js
targetYaw -= movementX * 0.004;
targetPitch -= movementY * 0.003;

targetDistance *= Math.exp(wheelDelta * 0.0012);
```

滚轮需先按 `deltaMode` 归一化，针对 macOS 触控板的连续小增量限制单次缩放幅度。

| 参数 | 建议值 |
|---|---:|
| 探索距离 | 3–8m |
| 战术距离 | 6–28m |
| 探索俯仰 | 15°–65° |
| 战术俯仰 | 35°–80° |
| Q/E 旋转速度 | 90°/s |
| 旋转阻尼 | 0.08s |
| 缩放阻尼 | 0.12s |

最终位置统一交由第二部分的 `CameraCollision` 求解。对话、骑乘和航海使用独立 Camera Profile。

#### 推荐正式键位

| 功能 | 键鼠 | 手柄 / Steam Deck |
|---|---|---|
| 移动 | WASD | 左摇杆 |
| 镜头 | 右键拖动、Q/E | 右摇杆 |
| 冲刺 | Shift | L3 |
| 交互 | F / 左键 | A |
| 取消 | ESC / 右键短按 | B |
| 背包 | I | Y |
| 角色 | C | 菜单轮盘 |
| 地图 | M | View |
| 任务 | J | 菜单轮盘 |
| 高亮交互目标 | Alt | LB |
| 战术模式 | O | R3 |
| 暂停 | Space / P | 指定快捷操作 |
| 系统菜单 | ESC | Menu |
| 快速保存 / 读取 | F5 / F9 | 系统菜单 |
| 战斗结束回合 | Enter | 长按 Y |

Steam Deck 兼容要求支持 Steam Input 键鼠模拟和标准 Gamepad API，检测重复来源，防止一次操作同时产生键盘和手柄事件。

#### 自动化验收

1. 镜头分别旋转 0°、90°、180°、270°，按 W 均沿画面前方移动。
2. 对角线移动速度误差 ≤1%。
3. WASD 取消点击路径延迟 ≤1 个物理 Tick。
4. 右键拖拽 1,000 次，零误触地面移动。
5. 打开背包并按 W/E/F，零天气变化、零遭遇、零世界交互。
6. 对话、战斗、骑乘、航海连续切换 100 次，零卡键。
7. 不可达 NPC、隔墙商人、关闭门后的交互触发数为 0。
8. 战斗表现最终位置与规则最终位置误差 ≤2cm。

---

## 3.2 游戏时间系统与昼夜、日程节律校准

### 3.2.1 P0：当前时间飞快的真实根因

前序核查发现，当前游戏同时存在多套不同含义的时间来源。

**用户感受到的高速时间流逝，可以直接追溯到 `elapsed` 回退公式。日历、天气与 NPC 日程还存在独立的不同步问题。**

#### A. 全局计时与时间读取链路

| 文件 | 行号 / 符号 | 当前行为 |
|---|---|---|
| `main.js` | 10246–10248 | `dt` 约束到 `.001–.05`，累计 `elapsed` |
| 同上 | 10469 | 调用 `weather.update` |
| 同上 | 10489–10504 | 非标题状态触发周期性世界更新 |
| 同上 | 16736–16787 | 每约 0.28 秒读取时间并更新相关系统 |
| `world/AtmosphereAndWeather3D.js` | 1656–1667 | 天气实际提供 `timeOfDayHours` |
| 同上 | 1734–1765 | 朝目标时间插值 |
| `world/UnifiedOpenWorldDirector.js` | 3169–3216、10807–10808 | 优先读取实际大气时间 |
| 同上 | 13232 | 使用 `floor(elapsed / 86400)` 等独立日计数 |
| 同上 | 13108–13112 | 跨午夜处理矿脉相关逻辑 |
| `main.js` | 20742 | 对话时间存在 10.5 回退 |
| 同上 | 22022 | 店铺时间存在 11.5 回退 |

`main.js:16736–16787` 核心读取逻辑：

```js
weatherState.hourOfDay ??
cal?.hourOfDay ??
((elapsed * 0.08 + 10.5) % 24)
```

但实际天气字段为：

```js
weatherState.timeOfDayHours
```

前序模块实测天气和日历预期读取的两个 `hourOfDay` 均为 `undefined`，因此该路径实际进入回退公式。

#### B. 当前时间倍率量化

```text
1 模拟秒 = 0.08 游戏小时
          = 4.8 游戏分钟
          = 288 游戏秒

1 游戏小时 = 12.5 模拟秒
1 游戏日   = 300 模拟秒
           = 5 模拟分钟
```

| 现实运行时长，正常帧率下 | 当前回退时钟推进 |
|---|---:|
| 10 秒 | 48 游戏分钟 |
| 30 秒 | 2.4 游戏小时 |
| 1 分钟 | 4.8 游戏小时 |
| 2.5 分钟 | 12 游戏小时 |
| 5 分钟 | 24 游戏小时 |

这解释了玩家刚进入游戏、浏览界面、阅读说明后便觉得世界时间已经大幅跳变的现象。

由于 `dt` 还有上限夹取，严重掉帧时实际墙钟倍率可能偏低。上述倍率严格对应累计模拟时间。

#### C. 天气系统本身并未按同一倍率自然推进

`world/AtmosphereAndWeather3D.js:1734–1765` 主要向 `targetHours` 插值，最高约 9.5 游戏小时/秒的变化速度用于目标时刻过渡。

前序测试：

| 采样 | 天气时间 | 日历值 |
|---|---:|---:|
| 初始状态 | 16.5 | 14 |
| 60 次 `1/60s` 更新后 | 16.5 | 14 |

因此不能将该插值速度解释成统一自然昼夜倍率。

真正的问题是：

- NPC / HUD 使用高速 `elapsed` 回退时间。
- 天气光照可以保持另一时刻。
- 店铺与对话可能使用固定回退时刻。
- 世界日计数可能按累计秒数独立计算。

这使同一游戏世界出现多个彼此不一致的“现在”。

---

### 3.2.2 P0：长休、短休、远征与联机时间推进冲突

#### 已核实时间写入和相关消费位置

| 文件 | 行号 | 当前行为 |
|---|---|---|
| `main.js` | 749、820 | 日历对象及主日计数初始化 |
| 同上 | 3618 附近 | 远征相关时间处理 |
| 同上 | 6001、6044 | 存档日期、时间恢复 |
| 同上 | 6161–6164 | 世界预设时间操作 |
| 同上 | 7087、7104 | 快捷键调整昼夜 |
| 同上 | 9245–9290 | 长休、日历及多个系统分别结算 |
| 同上 | 9337–9338 | 短休推进天气及公会时间 |
| `world/AtmosphereAndWeather3D.js` | 1397–1405 | 推进小时同时修改日历 |
| `systems/MultiplayerNetcodeAndSync.js` | 3561–3569 | 主机按 `dt * .01` 小时推进 |
| `main.js` | 18727、22825、23983 | 展示及特定场景时间操作 |

#### 长休存在已复现的重复推进

`main.js:9245–9290` 的长休逻辑推进天气约 8 小时。

天气内部又通过 `AtmosphereAndWeather3D.js:1397–1405` 将共享日历增加：

\[
8/24=0.333333\text{ 天}
\]

随后 `main.js:9275` 附近再增加 1 天。

前序真实模块结果：

```text
长休前日历：14
长休后日历：15.333333
实际增量：1.333333 天 = 32 小时
```

多个子系统对此次长休的理解也不同：

| 系统 | 当前长休相关推进 |
|---|---:|
| 天气 | 8 小时 |
| 公会 | 8 小时 |
| 共享日历 | 实测累计 32 小时 |
| 商贸 / 农业 | 1 天相关结算 |
| 遭遇相关逻辑 | 24 小时相关推进 |

这是明确的数据一致性缺陷。

此外，联机主机 `dt * .01` 小时相当于每现实秒 0.6 游戏分钟，一天约 40 分钟，与本地回退时钟相差 8 倍。

目前证据能够确认不同来源与长休重复推进，尚不足以证明所有时间源每一帧都叠加到同一个变量。修复时必须区分重复写入和多时钟分裂。

### 3.2.3 模态暂停缺失与时间污染

`main.js:10246–10248` 的 `elapsed` 在标题阶段仍会累计。`10489–10504` 虽然对部分世界更新设置了非标题条件，但进入游戏后，依赖累计 `elapsed` 的公式仍可能包含此前标题停留时间。

| 状态 | 当前主要风险 | 目标策略 |
|---|---|---|
| 标题 | 累计时间影响未来回退时钟 | 世界时钟不存在 |
| 创角 | 依赖共享运行时间和预生成世界 | 世界时钟不存在 |
| 对话 | 缺少统一暂停所有者 | 停表 |
| 背包 / 装备 | UI 展示与世界运行分离 | 停表 |
| 交易 / 拍卖 | 操作时间与营业时间可能错位 | 单机停表 |
| 回合制战斗 | 实时时间与回合时间并存风险 | 停止自然时间 |
| ESC 菜单 | 缺少统一计时暂停协议 | 停表 |
| 窗口失焦 | 恢复后可能出现计时偏差 | 单机自动停表 |

个别模块可以已有局部暂停条件。现有证据未覆盖每种弹窗下的完整运行时测试，因此不得将所有状态都标记为已经实测持续推进。

---

### 3.2.4 P0：统一单源 WorldClock

建议新增：

```text
src/time/
├── WorldClock.js
├── PauseReasonStack.js
├── CalendarRules.js
├── TimeEventScheduler.js
├── RestAndTravelResolver.js
└── WorldTimeAdapters.js
```

时间分成四类：

| 时钟 | 职责 | 是否受暂停影响 |
|---|---|---|
| RealClock | 性能统计、输入、网络 | 否 |
| PresentationClock | UI 动画、粒子、标题背景 | 按场景决定 |
| SimulationClock | 运动、AI、碰撞、动作 | 是 |
| WorldClock | 游戏日期、昼夜、日程、经济 | 是 |

世界时间仅允许 `WorldClock` 修改。

#### 建议初始节律

| 状态 | 1 现实秒对应游戏时间 | 一游戏日所需现实时间 |
|---|---:|---:|
| 城镇探索 | 1 分钟 | 24 分钟 |
| 野外探索 | 1.5 分钟 | 16 分钟 |
| 连续远途旅行 | 2 分钟 | 12 分钟 |
| 地下城 | 1 分钟 | 24 分钟 |
| 对话及普通模态 | 0 | 暂停 |
| 回合制战斗 | 按回合结算 | 不跟随现实秒 |
| 休整 | 显式时间跨度 | 批处理 |

建议首发采用统一 **1 现实秒 = 1 游戏分钟**，待核心体验稳定后再引入城野差异，避免跨区域出现突然加速感。

#### 数据结构

```ts
interface WorldClockState {
  schemaVersion: 1;
  totalGameSeconds: number;
  fractionalSecond: number;
  epochDay: number;
  calendarId: string;
  baseRate: number;
  lastEventSequence: number;
}
```

时间派生：

```js
const day = Math.floor(totalSeconds / 86400);
const secondOfDay = totalSeconds % 86400;
const hour = Math.floor(secondOfDay / 3600);
const minute = Math.floor(secondOfDay / 60) % 60;
```

禁止天气、NPC、商店再持有可独立推进的 `hourOfDay` 副本。

```js
class WorldClock {
  tick(realDt) {
    if (this.pauseReasons.size > 0) return;

    this.fraction += realDt * this.rate;

    const seconds = Math.floor(this.fraction);
    this.fraction -= seconds;

    if (seconds > 0) {
      this.advanceBy(seconds, "exploration");
    }
  }

  advanceBy(seconds, reason) {
    const from = this.totalGameSeconds;
    const to = from + seconds;

    this.scheduler.resolveInterval(from, to, reason);
    this.totalGameSeconds = to;
  }
}
```

生产实现需要确保结算与时间提交具备事务一致性。结算失败时恢复到上一次有效状态。

### 3.2.5 Pause Reason Stack：防止模态关闭后错误恢复

禁止简单使用：

```js
game.paused = true;
game.paused = false;
```

当背包上再打开设置、设置上再打开确认弹窗时，任意一层关闭都可能错误恢复游戏。

建议采用具有所有者的暂停 Token：

```js
const dialoguePause = clock.acquirePause("dialogue");
const settingsPause = clock.acquirePause("settings");

settingsPause.release(); // 对话仍然暂停
dialoguePause.release(); // 此时才恢复
```

内部使用：

```ts
Map<symbol, {
  reason: string;
  ownerId: string;
  acquiredAt: number;
}>
```

规则：

- 每个 Token 只允许释放一次。
- 关闭模态时释放自己的 Token。
- 手动暂停独立持有 Token，不被关闭背包解除。
- 单机失焦增加独立暂停原因。
- 返回标题统一销毁 Session 所属 Token。
- 暂停原因属于运行时状态，普通存档不持久化陈旧弹窗 Token。

联机模式由主机控制全局时钟。本地玩家打开背包只暂停自己的输入，不得单方面暂停所有玩家。

### 3.2.6 时间事件订阅与批处理休整

```ts
interface WorldTimeEvents {
  onMinuteTick(event: MinuteEvent): void;
  onHourChange(event: HourEvent): void;
  onDayPhaseChange(event: PhaseEvent): void;
  onDayRollover(event: DayEvent): void;
  onTimeAdvanced(event: TimeInterval): void;
}
```

所有事件携带：

```ts
interface TimeInterval {
  fromSec: number;
  toSec: number;
  elapsedSec: number;
  reason: 'exploration' | 'rest' | 'travel' | 'combat';
  sequence: number;
}
```

| 消费模块 | 时间依赖 | 结算策略 |
|---|---|---|
| 天气 / 光照 | 当前时刻与天气状态 | 插值渲染，只读时钟 |
| NPC 作息 | 班次边界 | 下一日程事件调度 |
| 商铺营业 | 开门、闭门时刻 | 穿越边界时切换 |
| 农作物 | 累计游戏小时 | 批量计算成熟度 |
| 租金、工资 | 合约到期时间 | 按到期次数结算 |
| 商队 | 行程及抵达时间 | 更新路线进度 |
| 矿脉刷新 | 下次刷新时间 | 到期刷新一次 |
| 季节 | 绝对日期 | 统一日历派生 |

长休 8 小时统一执行：

```js
restService.advance({
  durationSec: 8 * 3600,
  reason: "rest",
  actorIds: partyIds
});
```

禁止再分别调用天气 `+8h`、农业 `+1day`、商队 `+24h` 等独立推进。

跨越午夜时按真实边界数量结算：

```js
const crossedDays =
  Math.floor(toSec / 86400) -
  Math.floor(fromSec / 86400);
```

例如：

- 10:00 长休至 18:00，跨日 0 次。
- 22:00 长休至次日 06:00，跨日 1 次。
- 长途旅行 72 小时，跨日 3 次。

休整过程优先处理已排定的剧情、袭击、到期合同等中断事件。若第 3 小时发生中断，只提交已经真实经过的 3 小时。

回合制战斗建议每个完整战斗轮结算 6 游戏秒，避免每个参战单位分别推进 6 秒。

#### 验收标准

1. 标准探索 60 现实秒，推进 3,600 游戏秒，误差 ≤1 游戏秒。
2. 30/60/120 FPS 相同输入回放，世界时间误差 ≤1 秒。
3. 标题、创角停留 30 分钟，开局时间保持预设值。
4. 连续打开三层模态，任意顺序关闭，未释放最后一个 Token 前时间不变。
5. 长休 100 次，每次严格推进 28,800 游戏秒，绝无额外日计数。
6. NPC、HUD、天气、店铺读取时刻一致。
7. 同一区间批处理与逐分钟模拟得到一致的经济、农田和日程结果。
8. 保存读取后日期、季节、营业状态、下次结算时间完全一致。

---

## 3.3 游戏启动入口、主菜单、创角与存取档全生命周期重构

### 3.3.1 P0：当前主菜单五个入口实际表达了相互重叠的产品概念

结合实机主菜单截图，当前标题界面存在文字偏暗、入口集中、长文案争夺视觉优先级及功能关系不明确等问题。

最严重的问题是玩家无法凭按钮名称确定哪条路径才是正式开局。

| 当前入口 | 主要问题 | 建议归属 |
|---|---|---|
| 踏入峡谷 | 容易被理解为正式新游戏，实际可绕过精细创角 | 删除独立入口 |
| 缔造旅人身世 | 与四步创角功能重叠 | 合并到统一创角 |
| 四步精细创角 | 同层并列，暗示另有一套普通创角 | 作为新游戏必经流程 |
| 续写旧卷 | 存档状态、槽位选择、继续语义不完整 | 继续游戏 |
| 界铭与卷宗密文 | 世界种子、存档管理等概念混杂 | 拆分至高级世界设置和读取存档 |

世界观文案可以保留为副标题、章节标题及氛围说明。核心导航应使用玩家能够立即理解的标准 RPG 动词。

### 3.3.2 源码诊断：标题、创角、开局与存档存在状态断层

#### A. 标题启动时的存档检测不可靠

| 文件 | 行号 | 问题 |
|---|---|---|
| `main.js` | 949–957 | 异步存档列表完成前，以固定 `hasSave=false` 初始化 |
| 同上 | 1192–1209 | 继续游戏固定指向 `autosave` |
| 同上 | 5955–5963 | 刷新存档缓存，缺少完整标题状态同步 |
| 同上 | 5982–5985 | 无档时存在反向进入新游戏的行为 |
| `ui/DiegeticHudController.js` | 7337、7591、7660–7703 | 旧创角、新创角、种子、继续等多条入口行为 |

这会造成：

- 已有手动存档但没有自动存档时，继续游戏语义错误。
- 存档扫描尚未完成时，标题先显示错误状态。
- 点击继续后读取失败，可能意外进入新局。
- 玩家难以判断自己是否正在覆盖已有进度。

**继续游戏失败绝不允许自动创建新局。**

#### B. 精细创角的返回结构与主程序消费结构不一致

`systems/CharacterCreationAndFaceMorph3D.js:2139–2182` 构造的角色记录包含：

```text
level = 1
originId
appearanceMorph
abilities
spawnWorldPos
goldGp
```

`ui/DiegeticHudController.js:15746–15769` 提交时包含嵌套 `characterRecord` 及 `backgroundOriginId` 等字段。

`main.js:1930–1945` 存在等级 3、固定出生位置等默认角色构造逻辑。

`main.js:20200–20287` 的开局衔接未完整消费上述嵌套记录。

前序实测：

| 创角输入 | 主程序消费结果 |
|---|---|
| `origin_border_hunter` | 被 `monastery_scribe` 覆盖 |
| 自选能力值 | 未完整保留 |
| 外观参数 | 未完整传递 |
| 创角生成的角色记录 | 部分被默认角色配置替代 |

这是当前创角系统最严重的问题之一。即便创角界面、滑条和预览正常，正式开局仍可能丢失玩家选择。

截图 04 中转台按钮出现竖排压缩、人物脸部表现偏平、右侧面板底部留有较大空白。除了视觉布局外，还必须增加“预览模型与开局角色一致性”验收。

#### C. 世界种子、返回标题与跨局残留

| 文件 | 行号 | 风险 |
|---|---|---|
| `main.js` | 1363–1368 | 返回标题主要切换状态标记 |
| 同上 | 1637–1646 | 世界复用键未完整覆盖角色外观等状态 |
| 同上 | 5837–5878 | 存在世界复用和自动保存覆盖路径 |
| 同上 | 19558–19567 | 衣橱相关状态存在跨局复用 |
| `ui/DiegeticHudController.js` | 7660–7703 | 世界种子修改与世界重建直接耦合 |

当前设计容易形成以下错误链：

```text
角色 A 开局
→ 获取服饰 / 修改世界
→ 返回标题但旧 Session 未完整销毁
→ 同种子创建角色 B
→ 命中旧世界复用逻辑
→ 旧衣橱、NPC、世界状态或存档内容残留
```

第二部分及性能审计的场景销毁测试还发现，世界 `dispose()` 后仍残留宠物、矿业、餐桌三个根节点，其中矿脉仍有两个 Mesh、4,236 个理论三角面。

返回主菜单必须建立可测试的完整销毁协议。

---

### 3.3.3 P0：V19 存档字段存在已经复现的数据丢失

`main.js:5881–5952、6077–6095` 与 `platform/SteamPlatformAndSaves.js:3777–3803、3881–3888` 对同一系统采用不同字段名。

| 主程序写入 / 读取字段 | 平台序列化字段 |
|---|---|
| `v19AppearanceSpec` | `characterFaceMorphAndOrigin` |
| `v19WardrobeState` | `wardrobeFashionAndDyes` |
| `v19MaritimeState` | `maritimeSeafaringState` |
| `v19LeasedPremisesState` | `leasedPremisesAndStaff` |

前序真实序列化往返测试中，分别注入四个 Marker，**四个 Marker 均未成功保留**。

进一步发现：

- `platform/SteamPlatformAndSaves.js:3262` 附近的航海结构与实际系统状态还存在结构差异。
- 平台文件第 70 行附近定义的八岛 ID，与 `systems/MaritimeSeafaringAndShips3D.js:2029–2195` 实际岛屿 ID 零重合。
- `main.js:6004` 存在空背包未正确还原的风险。
- `main.js:6119–6141` 对 HP 等字段存在最低值处理及恢复不完整风险。

典型错误：

```js
if (save.inventory?.length) {
  restoreInventory(save.inventory);
}
```

这会将合法空背包解释成“没有提供背包数据”。

正确写法：

```js
if (Array.isArray(save.inventory)) {
  restoreInventory(save.inventory);
}
```

同理，`0 HP`、`0 金币`、`false`、空装备槽、空任务列表必须作为有效状态保留。

**存档系统必须先解决往返保真问题，再扩展更多自动保存入口。**

#### 存储失败仍返回成功

`platform/SteamPlatformAndSaves.js`：

- `416–427` 存在底层存储失败路径。
- `4263–4296` 上层仍可能返回成功结果。
- `4300–4328` 存在旧键回退。
- `4566–4583` 校验流程带可选性质。

前序无 `localStorage` 的真实模块测试中，保存接口仍返回成功。

原生端 `src-tauri/src/main.rs:83–120、344–366` 存在同名临时文件及失败后直接写入的处理路径，可能削弱原子替换保障。

**保存成功必须代表正式存储已提交、读取校验通过。内存对象构造成功不构成落盘成功。**

---

## 3.3.4 商业级 RPG 生命周期状态机

建议新增：

```text
src/app/
├── GameLifecycle.js
├── BootCoordinator.js
├── CampaignDraft.js
├── CampaignFactory.js
├── WorldSession.js
├── WorldSessionTeardown.js
└── SessionTransitionCoordinator.js

src/save/
├── SaveSlotManager.js
├── SaveSchema.js
├── SaveMigrationRegistry.js
├── SaveValidator.js
├── SaveTransaction.js
└── SaveIntegrity.js
```

### A. 正式生命周期

```text
BOOT_PRELOAD
    │
    ▼
TITLE_SCREEN
    ├── 继续游戏 ──────────→ LOAD_VALIDATION
    ├── 新游戏 ────────────→ NEW_CAMPAIGN_SETUP
    ├── 读取存档 ──────────→ SAVE_BROWSER
    ├── 设置 ──────────────→ SETTINGS
    └── 退出 ──────────────→ EXIT

NEW_CAMPAIGN_SETUP
    ↓
CHARACTER_CREATION
    ↓
CAMPAIGN_CONFIRMATION
    ↓
CREATE_SAVE_TRANSACTION
    ↓
WORLD_LOADING
    ↓
INTRO / TUTORIAL
    ↓
IN_GAME
    ↓
PAUSE_MENU
    ├── 继续
    ├── 保存游戏
    ├── 读取存档
    ├── 设置
    └── 返回主菜单 → SESSION_TEARDOWN → TITLE_SCREEN
```

所有状态转换必须由 `GameLifecycle` 发起。HUD 只发送请求，不直接构建世界、替换角色、写入存档。

```ts
interface LifecycleState {
  enter(context: TransitionContext): Promise<void>;
  exit(): Promise<void>;
  canTransitionTo(next: string): boolean;
}
```

每次异步转换使用唯一 `transitionId` 与 `AbortController`。快速双击新游戏、读取中返回、重复点击继续时，过期异步任务必须失效。

### B. 各阶段资源所有权

| 阶段 | 允许加载 | 禁止加载或运行 |
|---|---|---|
| BOOT_PRELOAD | 设置、字体、标题资产、存档索引 | 完整地图、NPC、地下城 |
| TITLE_SCREEN | 静态背景或轻量独立舞台 | 全量世界仿真、飞越建图 |
| NEW_CAMPAIGN_SETUP | 难度、世界配置元数据 | 真实世界重建 |
| CHARACTER_CREATION | 单角色、转台、外观数据 | 城镇、野外 NPC、经济仿真 |
| CREATE_SAVE_TRANSACTION | 规范化初始状态、槽位事务 | 未校验的自动覆盖 |
| WORLD_LOADING | 当前出生区、必要玩法模块 | 全世界同步生成 |
| IN_GAME | 当前 Session 资源 | 其他 Session 的活动状态 |
| SESSION_TEARDOWN | 清理与必要保存 | 新世界 Tick |

标题背景采用独立预烘焙画面，确需动态表现时使用独立轻量场景。标题阶段不应拥有正式 `WorldSession`。

### C. 标题界面正式规范

```text
                 烬冠之门
        Chronicles of the Cinder Crown

                  继续游戏
                   新游戏
                  读取存档
                    设置
                    退出
```

- 有可用存档时默认聚焦继续游戏。
- 无存档时默认聚焦新游戏。
- 扫描期间显示“正在检查存档”，禁止提前显示错误结论。
- 继续游戏下方显示最近角色、地点、等级及时间。
- 损坏存档显示修复或恢复备份选项。
- 浏览器无法可靠关闭普通标签页时隐藏退出按钮。
- Tauri 原生端提供正式退出操作。

---

### 3.3.5 合并为单一四步精细创角流程

#### 第一阶段：战役设置

```ts
interface CampaignDraft {
  draftId: string;
  difficultyId: string;
  worldPresetId: string;
  seed: string;
  generatorVersion: number;
  character: CharacterDraft;
  rulesetId: string;
}
```

普通玩家只需要选择难度与世界预设。

世界种子位于可折叠的高级选项中：

```text
难度：故事 / 标准 / 战术

世界预设：标准世界

▸ 高级世界设置
    世界种子：自动生成
    [重新生成] [输入指定种子]
```

种子修改只影响 `CampaignDraft`，不得立即销毁当前世界或覆盖现有存档。

#### 第二阶段：统一四步创角

| 步骤 | 内容 | 交付数据 |
|---|---|---|
| 1. 种族与体型 | 17 种族、体型、基础轮廓 | `raceId`、`bodyProfile` |
| 2. 外观 | 面容、肤色、发型、预览 | `appearanceMorph` |
| 3. 职业与能力 | 职业、属性分配、技能 | `classId`、`abilities` |
| 4. 身世与命名 | 背景、姓名、初始资源、确认 | `originId`、`name`、初始配置 |

截图 04 的转台按钮应改为水平排列或标准图标，确保无遮挡的全身预览。右侧操作区域采用固定底部导航，步骤内容独立滚动。

#### 第三阶段：唯一角色构造契约

```ts
interface CharacterRecord {
  id: string;
  name: string;
  level: number;
  raceId: string;
  classId: string;
  originId: string;
  abilities: Record<string, number>;
  appearanceMorph: AppearanceMorph;
  spawnWorldPos: Vec3;
  goldGp: number;
  inventory: InventoryEntry[];
}
```

```js
const character = CharacterFactory.create(
  validateCharacterDraft(draft.character)
);

const campaign = CampaignFactory.create({
  seed: draft.seed,
  difficultyId: draft.difficultyId,
  generatorVersion: draft.generatorVersion,
  character
});
```

原有旧字段只允许在兼容适配层转换：

```js
const source = payload.characterRecord ?? payload;

const originId =
  source.originId ??
  payload.backgroundOriginId;
```

若必要字段缺失，返回明确校验错误。禁止静默填回 `monastery_scribe` 或固定等级 3。

正式开局等级由战役规则决定。默认标准开局建议采用创角记录的等级 1，展示或开发测试角色独立隔离。

---

## 3.3.6 SaveSlotManager：多槽存档与原子化建档

### A. 槽位组织

现有平台已涉及：

```text
slot_1
slot_2
slot_3
autosave
quicksave
```

建议保留旧槽位读取能力，新增按战役隔离的槽位体系：

```text
campaigns/
  <campaignId>/
    manifest.json
    initial.save
    manual/
      <slotId>.save
    autosave/
      0.save
      1.save
      2.save
    quicksave/
      0.save
      1.save
```

| 类型 | 建议策略 |
|---|---|
| 初始档 | 创建战役时生成，保留恢复能力 |
| 手动档 | 多槽，覆盖前确认 |
| 自动档 | 每战役 3 槽轮转 |
| 快速档 | 每战役 2 槽轮转 |
| 兼容旧档 | 原始数据保留，迁移成功后产生新副本 |

`continueGame()` 从最近一次有效且可读取的存档中选择，不能硬编码仅查 `autosave`。

### B. 统一存档 Envelope

建议引入下一版规范，示例以 `schemaVersion:20` 表示。游戏内容版本与存档结构版本独立管理。

```ts
interface SaveEnvelope {
  schemaVersion: number;
  gameVersion: string;
  campaignId: string;
  slotId: string;
  revision: number;
  savedAtUtc: string;

  world: {
    seed: string;
    generatorVersion: number;
    regionId: string;
    worldDeltas: unknown;
  };

  character: CharacterRecord;
  party: unknown[];
  clock: WorldClockState;

  systems: {
    combat: unknown;
    quests: unknown;
    inventory: unknown;
    wardrobe: unknown;
    maritime: unknown;
    leasedPremises: unknown;
    economy: unknown;
    companions: unknown;
  };

  rngState: unknown;
  extensions: Record<string, unknown>;
  checksum: string;
}
```

正式落地时将 `unknown` 替换为各系统的版本化类型和运行时校验器。

世界存档保存种子、生成器版本和世界变更记录，禁止序列化 Three.js Mesh、DOM、材质、纹理、Worker 或运行时闭包。

### C. 新游戏原子建档

```text
确认开局
→ 校验 CampaignDraft
→ 分配全新 campaignId / slotId
→ 创建规范化初始角色与世界状态
→ 验证出生区域与必要支撑面
→ 生成初始快照
→ 写入临时存储
→ 重新读取并校验
→ 原子提交正式槽位
→ 更新存档索引
→ 进入正式世界与开场引导
```

任何阶段失败：

- 保留创角草稿。
- 不覆盖旧战役、旧自动档。
- 不显示保存成功。
- 不进入无法继续的半初始化 Session。
- 允许明确重试，并复用同一事务 ID 防止重复建档。

### D. Tauri 与浏览器写入策略

#### Tauri 端

针对 `src-tauri/src/main.rs:83–120、344–366`：

1. 使用与目标文件同目录的唯一临时文件名。
2. 写入完整序列化数据。
3. 执行文件 `sync_all()`。
4. 重新读取并验证校验和与 Schema。
5. 保留上一份可用存档。
6. 同文件系统内原子重命名替换。
7. 同步必要目录元数据。
8. 事务失败时保留旧正式档。

禁止临时写入失败后直接截断旧存档文件。

#### 浏览器端

优先使用 IndexedDB 的事务机制，同时提交存档数据与索引数据。

`localStorage` 保留为旧版导入来源或小型配置存储。遇到配额不足、隐私模式限制、存储接口缺失时必须明确返回失败。

```ts
type SaveResult =
  | {
      ok: true;
      slotId: string;
      revision: number;
      checksum: string;
    }
  | {
      ok: false;
      code: string;
      recoverable: boolean;
      message: string;
    };
```

同一槽位的写入必须串行化，拒绝旧 `revision` 覆盖更新版本。

---

## 3.3.7 V1–V19 向后兼容与数据迁移

建立纯函数迁移注册表：

```js
const migrations = new Map([
  [1, migrateV1ToV2],
  // ...
  [18, migrateV18ToV19],
  [19, migrateV19ToV20]
]);
```

```js
function migrateSave(original) {
  let data = structuredClone(original);

  while (data.schemaVersion < CURRENT_VERSION) {
    const migrate = migrations.get(data.schemaVersion);

    if (!migrate) {
      throw new Error("UNSUPPORTED_SAVE_VERSION");
    }

    const previous = data.schemaVersion;
    data = migrate(data);

    if (data.schemaVersion !== previous + 1) {
      throw new Error("INVALID_MIGRATION_STEP");
    }

    validateVersion(data);
  }

  return data;
}
```

V19 专项迁移至少覆盖：

| 旧字段来源 | 新版规范字段 |
|---|---|
| `v19AppearanceSpec` / `characterFaceMorphAndOrigin` | `character.appearanceMorph` 及角色身世 |
| `v19WardrobeState` / `wardrobeFashionAndDyes` | `systems.wardrobe` |
| `v19MaritimeState` / `maritimeSeafaringState` | `systems.maritime` |
| `v19LeasedPremisesState` / `leasedPremisesAndStaff` | `systems.leasedPremises` |

实施红线：

- 同名不同结构必须通过适配器转换，禁止仅替换字段名称。
- 航海岛屿 ID 必须建立人工确认的映射表，不能按数组顺序猜测。
- 两个旧字段同时存在且内容冲突时，保留原始副本并记录冲突。
- 旧版未知扩展字段保留在 `extensions`。
- 已经丢失且没有备份的数据无法通过迁移凭空恢复。
- 缺少受支持的迁移器时只读保护原档。
- 新版无法识别的未来存档禁止降级覆盖。

每一版至少准备一个历史真实样本及若干边界样本，包含空库存、零金币、死亡角色、八岛进度、租约、衣橱与多角色队伍。

---

## 3.3.8 P0：WorldSessionTeardown 全量销毁协议

当前 `main.js` 的标题切换与世界复用必须收敛到明确的 Session 所有权。

```ts
interface WorldSession {
  id: string;
  campaignId: string;
  abortController: AbortController;
  resources: ResourceRegistry;
  world: SpatialWorld;
  clock: WorldClock;
  actors: ActorRegistry;
  network: NetworkSession | null;
  dispose(): Promise<void>;
}
```

建议按以下顺序销毁：

```js
async function teardown(session) {
  session.freeze();
  session.abortController.abort();

  await session.pendingSaveBarrier();

  session.input.dispose();
  session.interactions.cancelAll();
  session.scheduler.dispose();

  await session.network?.disconnect();

  session.workers.dispose();
  session.audio.dispose();
  session.actors.dispose();
  session.world.dispose();

  session.resources.releaseAll();
  session.ui.dispose();
  session.clock.dispose();

  session.assertReleased();
}
```

实际实现中，保存任务必须使用独立事务生命周期，禁止被普通场景任务的 `abort()` 提前误杀。

#### 销毁清单

| 对象 | 必须完成的清理 |
|---|---|
| 主循环 | 注销 Session Tick，停止独立 RAF |
| 输入 | 释放上下文、监听器、Pointer Capture |
| 异步任务 | 中止寻路、建图、过期资源请求 |
| 世界 | 卸载 Chunk、建筑、地下城、浮岛、航海区域 |
| 角色 | 释放 NPC、宠物、坐骑、骨架、服装 |
| 交互 | 清除座位预约、交易、动作及临时状态 |
| UI | 销毁弹窗、HUD、动态 DOM、订阅 |
| GPU | 释放所属几何、材质、纹理、RenderTarget |
| 音频 | 停止音源、断开节点、注销场景音频 |
| 联机 | 关闭连接、复制器、心跳、重连任务 |
| 状态 | 清空任务、经济、天气、时钟及暂停原因 |

共享资产由引用计数管理，禁止一个 Session 释放标题舞台或其他 Session 仍在使用的公共资源。

同一应用可以保留全局 Renderer、AssetCache、平台桥接、用户设置。它们必须与具体战役的运行状态完全分离。

### 3.3.9 读档失败保护与跨局隔离

读档流程：

```text
选择存档
→ 校验文件完整性
→ 迁移到当前版本
→ 校验角色、世界、时间与模块引用
→ 构造独立的待加载状态
→ 验证出生点及必要资源
→ 冻结旧 Session
→ 提交 Session 切换
→ 销毁旧 Session
→ 激活新 Session
```

为避免同时持有两个完整世界造成显存峰值，可先构建新 Session 的纯数据状态与最小出生区域描述，再卸载旧世界的大型 GPU 资源。

若加载失败，保留当前 Session，或者从已验证的恢复快照重建。禁止在新档校验之前破坏旧档和当前游戏状态。

---

### 3.3.10 生命周期专项验收总表

| 测试场景 | 验收红线 |
|---|---|
| 首次启动无存档 | 新游戏为默认入口，继续游戏不可误触 |
| 仅有手动存档 | 继续游戏正确读取最近有效档 |
| 主菜单停留 30 分钟 | 零世界 Tick、零角色成长、零游戏时间推进 |
| 四步创角返回上一步 | 外观、属性、身世、姓名完整保留 |
| `origin_border_hunter` 开局 | 身世、属性与正式角色记录一致 |
| 同种子连续创建两个角色 | 衣橱、金币、任务、NPC 状态完全隔离 |
| 创建新战役 | 不覆盖其他战役的自动档 |
| V19 四个 Marker 往返 | **4/4 完整保留** |
| 空背包、零金币、0 HP | 读取后保持原值 |
| 创建存档时磁盘写入失败 | 明确失败、旧档完整、创角草稿保留 |
| 浏览器存储不可用 | 不得返回虚假成功 |
| 保存中断电模拟 | 至少保留上一份完整有效档 |
| 损坏存档 | 可识别、可恢复备份，不自动创建新局 |
| V1–V19 历史样本 | 逐版迁移通过，原始文件不被覆盖 |
| 标题与游戏往返 50 次 | 无残留 Session、无监听器持续增长 |
| 重复读档 100 次 | 几何、纹理、定时器、Worker 数量无持续增长 |
| 快速连续点击新游戏 | 仅创建一个战役和一份初始档 |

---

## 3A 阶段核心工程结论

本轮三个系统应共同建立三条唯一的状态写入路径。

```text
输入设备
    → InputRouter
    → InputContextStack
    → Movement / Interaction Command
    → 权威物理与规则状态

现实时间
    → WorldClock
    → 时间区间结算
    → 日程 / 天气 / 经济 / 农业

主菜单与创角
    → GameLifecycle
    → CampaignDraft
    → SaveTransaction
    → WorldSession
```

**优先修复顺序：**

1. **P0：存档保真与真实写入成功判定。** 立即阻止已有进度继续丢失。
2. **P0：统一输入路由与 WASD 角色控制。** 恢复最基础的移动、观察和交互体验。
3. **P0：WorldClock 与模态暂停栈。** 消除五分钟一天、长休重复结算及跨系统时间错位。
4. **P0：唯一创角记录与原子建档。** 确保玩家选择真实进入游戏。
5. **P0：WorldSession 完整销毁。** 消除返回标题、重复读档和同种子开局的跨局污染。
6. **P1：控制手感、镜头阻尼、手柄适配与生命周期体验精修。**

在这三条状态链稳定之前，应冻结新增普通玩家快捷键、独立时间推进器、旁路创角入口及绕过统一序列化的存档字段。

---

## 3.4 UI 系统与视觉/图标彻底去「AI 批量生成感」重塑方案

> **审计基线**：V19，Git `1f9604198cf0042491d91e7c4d5693892a1ef40e`。本节结合前序源码核查、真实模块测试、标题截图及 `docs/screenshots/` 下 16 张场景截图。明确区分已复现缺陷、截图观察和建议设计参数。部分模块的前序记录仅保留文件级结论，未保留的行号不补造。

### 3.4.1 总体视觉诊断：当前界面缺少统一的视觉语言与信息优先级

《烬冠之门》的 UI 已经拥有大量独立面板、图标、纹章、装饰框、状态标签和功能入口。但从实机画面看，这些资产之间缺少共同的设计约束。

当前最严重的六类问题：

| 问题 | 玩家直观感受 | 工程根因 | 优先级 |
|---|---|---|---|
| 功能入口过度外露 | 不知道应该先点哪里 | 每个版本新增独立按钮、快捷键和面板 | P0 |
| 图标语义失真 | 不同物品看起来完全一样 | 资产 ID 与图标 ID 缺乏规范映射 | P0 |
| 字段错配 | 满屏重复「奇珍」等无意义名称 | UI 与领域模型分别定义数据结构 | P0 |
| 样式层叠 | 面板像来自不同游戏 | 局部 CSS、内联样式、强制覆盖长期累积 | P1 |
| 图标廉价感 | 彩色图块、渐变纹章难辨识 | 多套程序化资产缺少统一艺术指导 | P1 |
| DOM 重建 | 滚动跳动、焦点丢失、操作迟钝 | 面板模板与业务刷新耦合 | P0 |

**整体重构方向**：建立一个稳定、有克制的暗色奇幻 CRPG 界面，以深色石墨底、旧铜结构、暖白正文和少量烬金强调色为主。屏幕空间优先留给角色、场景和当前决策。

---

### 3.4.2 全部 16+1 张截图联合视觉审计

`main.js:22897–24153` 包含 16 个展示场景分支。`22216–22422` 还存在专门针对展示的布局覆盖逻辑。

因此，截图可以证明相应画面能够被构造出来，也能暴露视觉缺陷。功能是否能够通过普通玩家操作完整到达，还需要独立验证。

| 截图 | 已观察到的视觉问题 | 技术美术及 UI 修复要求 |
|---|---|---|
| 实时标题 | 五个入口拥挤，文字偏暗，长文案争夺视觉焦点 | 标准标题菜单、背景暗化遮罩、单一主操作 |
| 01 瀑布 | 两条高亮白带、高频体素地形与双彩虹同时抢占注意力 | 水体亮度压缩、彩虹条件触发、远景细节降频 |
| 02 建筑远景 | 大面积平直裸露台基，建筑与地表连接突兀 | 基座过渡、坡脚、结构支撑与地表材质融合 |
| 03 城镇街道 | 街道存在草木穿插、远景变化突兀 | 道路植被排斥区、LOD 过渡及建筑落地检查 |
| 04 精细创角 | 转台按钮竖排压缩、人物面部偏平、面板下部空白较大 | 全身预览与表单分区、固定底部导航、面部补光 |
| 05 衣橱 | 墙体遮挡左侧画面，大量服饰使用相同图标 | 独立试衣舞台、按真实款式生成缩略图 |
| 06 餐桌 | 九个「奇珍」，桌椅与草地关系生硬 | 修正展示字段、餐具资产映射、餐桌地面接触 |
| 07 乐器 | 演奏键位密集，前景角色阻挡主要观察目标 | 独立演奏 HUD、近景构图、键位分组 |
| 08 租屋 | 多层厚重卡片、底部内容裁切 | 单层主面板、固定操作栏、内容区独立滚动 |
| 09 航海 | 水面白带明显，船帆遮挡舵手 | 航海镜头专用构图、水面高光收敛 |
| 10 地下城 | 地下环境仍显示地表小地图 | 切换地图数据源，使用楼层与已探索区域 |
| 11 冶炼 | 配方与说明文字密集，姿势和操作反馈不够清晰 | 配方分级、材料差额、明确加工进度 |
| 12 炼药相关 | 鹿与建筑屋檐交叠风险，截图未清晰呈现炼药面板 | 清理展示场景、补齐实际交互到达测试 |
| 13 骑乘 | 多套 HUD 同时占据画面 | 骑乘状态替换步行操作提示 |
| 14 NPC 对话 | 玩家后背遮挡 NPC，视觉焦点错位 | 过肩镜头候选选择、对话独立 HUD |
| 15 法术战斗 | 彩色方块感明显，墙体剖切仍有残留 | 统一技能纹章、战斗目标反馈与自动剖切 |
| 16 联机 | 远端角色呈现简陋方块形态，名条信息不足 | 远端角色外观同步、姓名与延迟状态验证 |

特别注意：

- `main.js:23908–23920` 对战斗展示场景进行了手动剖切处理。
- `main.js:24006–24126` 存在联机展示使用的硬编码远端 Peer 数据。
- 截图 15、16 不应直接作为自动室内剖切和真实四人联机通过验收的证据。

---

### 3.4.3 P0：UI 源码与数据契约专项诊断

#### A. 九个「奇珍」已经定位到实际字段错配

| 文件 | 精确定位 | 实际行为 |
|---|---|---|
| `ui/GuildFishingCookingTradeUI.js` | 265–273 | 名称解析失败回退为「奇珍」 |
| 同上 | 9988–10006 | 使用 `ter.polityNameZh`、`ter.polityId`、`p.labelZh` |
| `systems/TablewareAndDiningPlating3D.js` | 1838 附近 | 对应数据提供 `id`、`nameZh` |
| 同上 | 2555 附近 | 对应展示数据提供 `speciesNameZh` |
| 同上 | 2699、2731–2827 | 餐桌、座位、摆盘与账单数据 |

前序真实模块测试已经复现截图 06 的九个「奇珍」。

这是数据契约断裂。即使将图标、字体和边框全部重做，错误名称仍然会继续出现。

建议建立统一展示模型：

```ts
interface DisplayItem {
  id: string;
  name: string;
  iconId: string;
  category: string;
  quantity: number;
  rarity?: string;
  description?: string;
}
```

在模块适配层完成旧字段转换：

```js
function toDishViewModel(raw) {
  const id = raw.id ?? raw.polityId;

  const name =
    raw.nameZh ??
    raw.speciesNameZh ??
    raw.polityNameZh ??
    raw.labelZh;

  if (!id || !name?.trim()) {
    return reportInvalidDisplayRecord(raw);
  }

  return {
    id,
    name,
    iconId: iconRegistry.resolve(id),
    category: raw.category ?? "dish",
    quantity: raw.quantity ?? 1
  };
}
```

生产版本缺失名称时显示「未命名物品」与可诊断 ID，开发版本直接报告具体字段错误。

**禁止使用「奇珍」「神秘物品」「古老遗物」等模糊世界观文本掩盖数据错误。**

#### B. 140 款服装实际只映射到 9 张图

| 文件 | 行号 | 现状 |
|---|---|---|
| `systems/WardrobeFashionAndDyeSystem3D.js` | 127 | 七个装备部位 |
| 同上 | 311 | 36 种染料 |
| 同上 | 2287–2288 | 七槽各 20 款，共 140 款 |
| `ui/DiegeticHudController.js` | 15793–15814 | 服饰图标选择逻辑 |
| 同上 | 16543–16578 | 衣橱与外观相关展示映射 |

前序对 140 款真实服饰执行映射统计：

| 指标 | 结果 |
|---|---:|
| 实际服饰数量 | 140 |
| 实际不同图标数量 | **9** |
| 图标数量与服饰数量之比 | **6.43%** |
| 平均每张图标对应服饰 | 15.56 件 |
| 上衣相关典型映射 | `arm_archmage_robe` |

这会导致玩家无法从轮廓判断长袍、外套、短衣或其他剪裁差异。

后续资产验收应要求：

```text
140 个服装 ID
→ 140 个明确的资产 Manifest 记录
→ 对应真实几何和剪裁的基础缩略图
→ 独立主色与副色遮罩
```

允许真正共享相同几何、仅颜色不同的变体复用底图，但必须能够解释复用关系，并确保最终缩略图可区分。

#### C. 样式与弹窗架构长期叠加

| 模块 | 已核实问题 | 改造优先级 |
|---|---|---|
| `ui/SvgIconsAndTheme.css` | 前序统计约 392 行涉及 `!important` 强制覆盖 | P1 |
| `ui/DiegeticHudController.js:6837–6965` | 独立快捷键路由，与主程序重复 | P0 |
| 同上 `15459–15463` | 创角转台按钮相关布局，截图出现明显压缩 | P1 |
| `ui/InteractiveDialogueModalUI.js:182–301` | 高层级 `z-index:4200` 及面板截断风险 | P0 |
| 同上 `982–996` | 独立键盘事件监听 | P0 |
| `ui/V11ExpansionPanelsUI.js:11668–11736` | UI 自行组织联机状态，存在过早显示已连接风险 | P0 |
| `ui/GuildFishingCookingTradeUI.js:9841–9869` | UI 自行扣款、摆盘并发送回调 | P0 |
| 同上 `10399–10458` | 部分加工行为已在 UI 执行，随后继续通知业务回调 | P0 |
| 同上 `11209–11276` | 拍卖结果事件结构与消费方不一致 | P0 |

这些模块已经超出了正常 View 的职责边界。UI 在部分流程中直接拥有资产、货币、操作结果和连接状态，导致视觉表现与真实游戏状态产生分叉。

#### D. 多代图标和地图资产职责尚未统一

| 文件 | 当前承担的职责 | 收口要求 |
|---|---|---|
| `PolychromeIconLibrary.js` | 多彩图标与程序化视觉资源 | 保留资产目录和必要兼容映射，迁出运行时装饰生成 |
| `VoxelIsometricIconRenderer.js` | 体素等轴图标绘制 | 转入离线资产构建工具 |
| `BakedFantasyArtAtlases.js` | 图集及预生成美术资源 | 收敛为只读 Manifest 和资源加载器 |
| `CartographicAtlasAndPortraits.js` | 地图、肖像等视觉表达 | 区分地表、地下、室内、航海等不同数据源 |
| `SvgIconsAndTheme.css` | SVG、主题、布局与覆盖规则 | 拆为 Token、基础组件、面板样式和兼容层 |

前序测量需要特别澄清：

- 首包模块导入时，实际图标栅格化数量为 **0**。
- 强制预热 616 个图标时，前序测试耗时约 **214ms**。
- 不能将 616 个图标全部计入当前必经启动路径。
- 生产环境仍应取消完整图标集的运行时集中生成，避免首次打开相关界面时出现长任务。

#### E. `innerHTML` 重建与数据刷新

现有大型 UI 文件存在大量模板式面板构造路径。`GuildFishingCookingTradeUI.js:9988–10006` 等展示逻辑，以及 HUD 衣橱相关 `15793–15814、16543–16578`，应优先改造为稳定节点绑定。

全量 HTML 替换的风险包括：

- 输入框光标和焦点丢失。
- 滚动容器位置重置。
- 按钮重新创建导致监听器管理复杂。
- 图标重复解析及资源解码。
- 高频布局计算、样式重算与垃圾回收。

前序记录没有保留每个 `innerHTML` 写入点的逐帧调用次数，因此不能将全部模板渲染断言为每帧执行。施工时必须通过 DOM Mutation 及性能探针识别真正热路径。

---

## 3.4.4 高难度专项 A：统一 UI Design System

### A1. 视觉设计原则

建议将视觉方向定义为：

**克制的锻铜框架、深石墨底色、暖白文字、旧羊皮纸局部阅读材质、极少量烬金强调。**

装饰优先服务于层级识别。禁止每个物品、按钮、说明段落同时拥有独立的渐变、纹章、发光和厚边框。

### A2. 完整 Design Token

建议新增：

```text
src/ui/design/
├── tokens.css
├── typography.css
├── components.css
├── motion.css
├── accessibility.css
└── legacy-overrides.css
```

#### 色彩语义表

| Token | 色值 | 使用范围 |
|---|---|---|
| `--surface-world` | `#101316` | HUD 最深底色 |
| `--surface-panel` | `#191D20` | 主面板 |
| `--surface-raised` | `#24292C` | 弹出菜单、选中层 |
| `--surface-hover` | `#303638` | 悬停背景 |
| `--ink-primary` | `#EFE6D3` | 正文、主要数值 |
| `--ink-secondary` | `#C1B8A5` | 次要说明 |
| `--ink-muted` | `#9A958B` | 辅助信息 |
| `--bronze` | `#96734B` | 锻铜结构线 |
| `--ember` | `#E2B86C` | 主操作、选中、高亮 |
| `--health` | `#CB6659` | 生命 |
| `--mana` | `#75A8CC` | 法力、魔法资源 |
| `--success` | `#91B78B` | 成功、可用 |
| `--danger` | `#E08170` | 危险、错误 |
| `--parchment` | `#D9C6A1` | 日志、地图、文书阅读 |

资源颜色同时配合图形与文字，禁止仅通过红绿差异表达可用性。

正文在实际合成背景上的对比度目标 ≥4.5:1，大字号及非文字控件目标 ≥3:1。

#### 排版字阶

| 类型 | 字号 / 行高 | 使用位置 |
|---|---|---|
| Display | 40/50px | 标题、章节 |
| H1 | 28/36px | 主面板标题 |
| H2 | 21/30px | 分区标题 |
| H3 | 17/26px | 物品名、操作组 |
| Body | 16/25px | 对话、任务正文 |
| UI | 14/21px | 按钮、列表、常规信息 |
| Caption | 12/18px | 辅助标签、快捷键 |

中文标题可以采用有授权的宋体或衬线字体，正文优先系统中文黑体。数字使用等宽数字特性减少计数变化引起的布局跳动。

```css
:root {
  --font-body:
    "PingFang SC", "Microsoft YaHei", sans-serif;

  --font-heading:
    "Songti SC", "Noto Serif CJK SC", serif;

  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-6: 24px;
  --space-8: 32px;

  --radius-sm: 3px;
  --radius-md: 6px;
  --radius-lg: 10px;

  --control-height: 40px;
  --touch-target: 44px;
}
```

#### 材质与边框红线

- 面板主体边框 1px，重要外框最大 2px。
- 单个面板最多一层主要锻铜结构。
- 羊皮纸材质仅用于文书、地图、任务长文阅读区。
- 背景纹理透明度建议 3%–8%。
- 禁止连续三层以上装饰边框嵌套。
- 禁止普通按钮默认外发光。
- 每个面板最多一个主强调色操作按钮。
- 避免大面积实时 `backdrop-filter: blur()` 叠加，特别是 WKWebView。

#### z-index 与动效规范

```css
:root {
  --z-world: 0;
  --z-hud: 100;
  --z-context: 200;
  --z-popover: 300;
  --z-modal: 400;
  --z-confirm: 500;
  --z-tooltip: 600;
  --z-toast: 700;
  --z-transition: 800;

  --motion-fast: 90ms;
  --motion-normal: 150ms;
  --motion-panel: 200ms;
}
```

取消单个模块自行声明 `4200`、`9999` 等层级。统一挂载到根级 UI Portal，避免父节点 `transform`、`opacity`、`overflow` 形成意外的层叠上下文或裁切。

动效仅优先使用 `opacity` 和 `transform`。常规面板展开不超过 200ms，支持 `prefers-reduced-motion`。

---

### A3. 极简常驻 HUD 信息架构

#### 探索模式

```text
┌──────────────────────────────────────────────┐
│ 队伍头像 / 生命                    小地图 / 时间 │
│                                              │
│                                              │
│                主世界观察区                    │
│                                              │
│            [F] 与铁匠交谈                     │
│                                              │
│ 当前任务摘要                  消息 / 快捷操作    │
└──────────────────────────────────────────────┘
```

**探索常驻内容：**

1. 主角与队伍简化生命状态。
2. 小地图与当前地点。
3. 当前追踪任务一条。
4. 当前目标交互提示。
5. 必要的战利品与系统反馈。

以下内容默认收起：

- 农业、钓鱼、烹饪、冶金、乐器、商店经营。
- 世界种子、版本说明、系统数量统计。
- 完整属性、抗性、熟练度、长段任务说明。
- 航海、坐骑、宠物等当前未激活玩法。
- 完整快捷键教程及调试信息。

#### 战斗模式

自动切换成战术 HUD：

```text
顶部：先攻顺序 / 当前回合
左侧：队伍生命与关键异常状态
底部：动作 / 附赠动作 / 移动 / 技能栏
右侧：目标摘要 / 命中率 / 伤害预估
右下：结束回合
```

战斗状态读取 `rules/DnD5eCombatAndSpells.js:5331–5406` 所使用的权威移动结果，统一字段为 `moveRemaining`。

#### 特殊模式

| 模式 | HUD 替换规则 |
|---|---|
| 对话 | 隐藏常规技能栏与任务列表，保留说话者及选项 |
| 骑乘 | 步行动作替换为坐骑速度、耐力与下马 |
| 航海 | 切换航向、航速、吃水风险和靠泊提示 |
| 地下城 | 替换地表地图为当前层地图 |
| 演奏 | 显示独立节拍与键位区域 |
| 制作 | 进入工作台专属面板，减少世界 HUD 噪音 |

建议使用 HUD 可见性预算：

- 探索态常驻 UI 实际覆盖面积 ≤15%。
- 战斗态 ≤25%。
- 主体观察区域中央 50% 默认无常驻遮挡。
- 同时显示的普通 Toast ≤3 条。
- 任务摘要最多两行，超出进入任务日志。

---

### A4. 统一 ModalManager 与焦点管理

```ts
interface ModalSpec {
  id: string;
  owner: string;
  layer: "modal" | "confirm" | "popover";
  pauseWorld: boolean;
  blockWorldInput: boolean;
  closeOnEscape: boolean;
  restoreFocus: boolean;
}
```

```js
const result = await modalManager.open({
  id: "wardrobe",
  owner: session.id,
  layer: "modal",
  pauseWorld: true,
  blockWorldInput: true,
  closeOnEscape: true,
  restoreFocus: true
});
```

打开流程：

```text
记录当前焦点
→ 压入 InputContext
→ 获取 WorldClock 暂停 Token
→ 创建 Portal 根节点
→ 设置下层 inert
→ 激活初始焦点
```

关闭流程：

```text
销毁订阅与临时监听
→ 移除当前层
→ 释放本层输入与暂停 Token
→ 恢复下层可交互状态
→ 恢复原焦点
```

必须满足：

- ESC 每次只关闭一层。
- 有模态时 Tab 焦点不进入世界底层控件。
- 弹窗中滚轮不能触发镜头缩放。
- 弹窗内部鼠标松开不能触发世界移动。
- 所有按键通过 3.1 的 `InputRouter`。
- 关闭嵌套弹窗时，仍保持下层背包或交易界面的暂停状态。
- 手柄提供明确的默认焦点、焦点移动和返回行为。

---

### A5. 去除全量 `innerHTML` 重建：增量视图绑定

建议使用轻量 Store + Selector + Dirty Flag，不要求整体迁移前端框架。

```ts
interface ViewBinding<T> {
  select(state: GameState): T;
  equals(a: T, b: T): boolean;
  patch(next: T, previous: T): void;
  dispose(): void;
}
```

传统风险模式：

```js
panel.innerHTML = renderEntireInventory(state);
```

改为稳定节点更新：

```js
function patchItemRow(row, item) {
  if (row.name.textContent !== item.name) {
    row.name.textContent = item.name;
  }

  if (row.quantity.textContent !== String(item.quantity)) {
    row.quantity.textContent = String(item.quantity);
  }

  if (row.icon.dataset.iconId !== item.iconId) {
    patchIcon(row.icon, item.iconId);
  }
}
```

列表按物品实例 ID 维护：

```js
const rows = new Map();

function reconcileItem(item) {
  let row = rows.get(item.instanceId);

  if (!row) {
    row = createItemRow();
    rows.set(item.instanceId, row);
  }

  patchItemRow(row, item);
}
```

列表刷新时额外处理删除节点、排序及滚动锚点恢复。超过约 100 个项目的滚动容器启用窗口化渲染。

刷新频率建议：

| 数据 | 更新时间 |
|---|---|
| HP、金币、装备 | 领域事件变化时 |
| 时钟 | 游戏分钟变化时 |
| 任务 | 阶段变化时 |
| 物品列表 | 背包版本变化时 |
| 小地图人物标记 | 10–15Hz |
| 目标拾取提示 | 指针目标变化时 |
| 世界空间血条 | 只更新可见目标的位置 |

所有读布局操作集中于一批，DOM 写入集中在另一批，避免交错调用 `getBoundingClientRect()` 和修改样式。

**性能验收：**

- 静止 HUD 每秒无意义节点重建数为 0。
- 更新一次金币只修改对应数值节点。
- 背包滚动后收到一件物品，原滚动位置与选中项保持稳定。
- 面板打开后的常规 UI 更新 P95 ≤1ms。
- 1,000 项背包列表同时挂载行数建议 ≤80。
- 连续开关弹窗 500 次，监听器及 DOM 节点数量回落到稳定基线。

---

## 3.4.5 高难度专项 B：双轨视觉资产生产管线

### B1. 轨道一：功能、技能、HUD、状态图标统一为奇幻纹章 SVG

使用范围：

- 设置、保存、返回、地图、任务、背包。
- 角色属性、行动资源、状态效果。
- 技能类别、法术学派、战术操作。
- 交互类型、方向提示、游戏手柄指示。

#### SVG 制作规范

| 项目 | 小图标 | 大图标 |
|---|---|---|
| `viewBox` | `0 0 24 24` | `0 0 32 32` |
| 基准描边 | 1.5 | 2 |
| 安全留白 | 2px | 3px |
| 色彩数量 | 1–2 | 1–2 |
| 线帽 | round | round |
| 拐角 | round / 统一切角 | 同左 |
| 最小可辨内部间隙 | 1.5px | 2px |

禁止：

- 四色以上的无语义渐变。
- 默认发光、投影、玻璃高光。
- 过量羽毛状细线和装饰碎片。
- 将 SVG 内嵌位图。
- 每个图标自带不同角度的投影和立体边框。
- 用颜色区别两个轮廓几乎相同的功能。

示例：

```svg
<svg viewBox="0 0 24 24"
     fill="none"
     stroke="currentColor"
     stroke-width="1.5"
     stroke-linecap="round"
     stroke-linejoin="round">
  <path d="M4 5 10 3 16 5 20 3V19L16 21 10 19 4 21Z"/>
  <path d="M10 3V19M16 5V21"/>
</svg>
```

该示例采用固定轮廓、有限内部结构及 CSS 继承颜色。

#### Icon Registry

```ts
interface GlyphDefinition {
  id: string;
  semantic: string;
  category: string;
  viewBox: 24 | 32;
  source: string;
  labelKey: string;
  aliases: string[];
  revision: number;
}
```

```js
const glyphs = {
  "ui.map": {
    source: "glyphs/map.svg",
    labelKey: "ui.map",
    category: "navigation",
    viewBox: 24
  },
  "status.poisoned": {
    source: "glyphs/poisoned.svg",
    labelKey: "status.poisoned",
    category: "condition",
    viewBox: 24
  }
};
```

构建时合并为 SVG Sprite，运行时通过 `<use>` 引用，避免重复解析大段 SVG 字符串。

#### 静态质检脚本

建议新增 `scripts/art/validate-glyphs.mjs`：

1. 校验全部 `viewBox`。
2. 校验描边只使用允许值。
3. 校验路径几何及描边外扩后的边界。
4. 拒绝外部引用、脚本、内嵌图片及未经批准的 Filter。
5. 检查主副色数量。
6. 检查 ID 唯一、调用引用可解析。
7. 输出 16、20、24、32px 四种尺寸的联系表。
8. 对高度相似轮廓生成待人工复核清单。

最终目标是在缩小到 20px、取消颜色后，主要功能仍可通过轮廓辨认。

---

### B2. 轨道二：物品、服饰、美食和器皿采用离线预烘焙图集

适用范围：

- 真实库存物品和视觉装备。
- 140 款微体素服装。
- 食品、餐具、饮料及制作材料。
- 乐器、饰品、家具与经营商品。

建议目录：

```text
art/
├── glyphs/
├── item-recipes/
├── wardrobe-recipes/
└── palettes/

scripts/art/
├── bake-item-atlas.mjs
├── bake-wardrobe-atlas.mjs
├── pack-atlas.mjs
├── validate-atlas.mjs
└── render-contact-sheet.mjs

public/art/
├── atlas-manifest.json
├── items-00.webp
├── items-01.webp
├── wardrobe-00.webp
└── wardrobe-mask-00.png
```

#### 离线生产链路

```text
领域物品注册表
→ 解析 assetId 与几何 Recipe
→ 构造独立预览模型
→ 固定正交等轴镜头
→ 标准化灯光、背景与构图
→ 高分辨率离屏渲染
→ 下采样、透明边缘处理
→ 生成颜色及染色遮罩
→ Atlas Packing
→ Manifest 与自动质检
```

现有 `VoxelIsometricIconRenderer.js` 可以作为离线几何或绘制基础。`BakedFantasyArtAtlases.js` 收敛为图集索引与加载适配器。

生产运行时不应导入完整离线生成器依赖链。

#### 建议统一渲染规范

| 参数 | 建议值 |
|---|---|
| 投影 | Orthographic |
| 水平角 | 45° |
| 俯视角 | 35.264° |
| 主光 | 左前上方 |
| 补光 | 主光约 30% |
| 轮廓光 | 主光约 15% |
| 内部烘焙尺寸 | 256×256 |
| 基础输出 | 96×96 |
| 高清输出 | 128×128 |
| 主体占比 | 76%–84% |
| 安全留白 | 至少 8% |
| 图集页 | 2048×2048 起步 |
| 图块间隔 | 4px，含边缘扩展 |

统一相机方向和光照，不统一抹平物品本身的轮廓。细长物品允许指定资产级旋转适配。

#### Atlas Manifest

```json
{
  "version": 1,
  "assets": {
    "wardrobe.example_coat_01": {
      "page": "wardrobe-00.webp",
      "rect": [4, 4, 128, 128],
      "maskPage": "wardrobe-mask-00.png",
      "slot": "torso",
      "geometryId": "coat_01",
      "pivot": [0.5, 0.5],
      "tintChannels": ["primary", "secondary"],
      "revision": 1
    }
  }
}
```

Manifest 必须使用真实注册表 ID。上例名称仅展示数据结构。

读取流程：

```js
const entry = atlas.resolve(item.assetId);

await atlas.loadPage(entry.page);

iconView.setSprite(entry.rect);
```

背包只加载当前可见物品所在图集页。禁止打开主菜单时预加载全部 616 个资产。

---

### B3. 140 件时装的双色染色与真实映射

服装图标必须从第二部分的服装几何与材质定义派生，保证角色穿着内容和库存图像在剪裁、颜色、配件上保持一致。

```ts
interface WardrobeIconRecipe {
  garmentId: string;
  slot: string;
  geometryId: string;
  primaryMaterialIds: string[];
  secondaryMaterialIds: string[];
  fixedMaterialIds: string[];
  canonicalBodyProfile: string;
}
```

输出：

- `BaseColor`：中性织物明暗、固定装饰。
- `Mask.R`：主染色区域。
- `Mask.G`：副染色区域。
- `Mask.B`：允许保留金属、皮革等区域。
- `Alpha`：透明轮廓。

染色合成示意：

```glsl
vec3 dyed = baseColor;

dyed = mix(
  dyed,
  luminanceBase * primaryTint,
  mask.r
);

dyed = mix(
  dyed,
  luminanceBase * secondaryTint,
  mask.g
);
```

运算在线性颜色空间进行，最后输出为 sRGB。明暗关系来自原始织物，避免直接以纯色覆盖细节。

支持两种实现：

1. 使用统一图标渲染层和共享 Shader 批量合成。
2. 对当前可见染色组合做离屏合成与有界 LRU 缓存。

七槽、140 款、36 染料、主副双色若全部预生成：

\[
140\times36\times36=181,440
\]

因此应烘焙基础几何与遮罩，运行时按实际组合进行轻量颜色合成。

不得创建 181,440 张独立纹理，也不得为每件库存物品分配一个独立 WebGLRenderer。

#### 图集验收

- 140/140 服装资产 ID 均可解析。
- 每个款式与实际服装几何对应。
- 所有共享基础图关系具有明确的变体说明。
- 主副颜色独立变化，不污染金属及固定装饰。
- 正式运行时启动阶段图标批量栅格化次数为 0。
- 单张 2048² RGBA8 图集约占 16MiB 未压缩纹理内存，按页面实施预算及回收。
- 物品名称、缩略图、角色实际穿着三者一致。

---

### 3.4.6 文案瘦身与去批产感验收

#### 常规物品卡片

默认只允许：

```text
[图标] 暮鸦旅行外套
       外衣 · 精良
       护甲 +2      36 金币
```

限制：

- 标题一行。
- 分类及品质一行。
- 核心数值最多两项。
- 默认卡片不展示长背景故事。
- 同时出现的徽章最多两个。

#### Tooltip 分层

| 层级 | 展示内容 |
|---|---|
| 第一层 | 名称、图标、类型、品质 |
| 第二层 | 核心效果、条件、对比增减 |
| 第三层 | 价格、重量、来源 |
| 扩展详情 | 背景故事、完整规则、制作渠道 |

普通提示说明最多三行。复杂 D&D 规则通过长按或展开查看。

禁止将版本号、实现规模、功能统计以及“沉浸式”“史诗级”“高度自由”等开发宣传语写进正常操作界面。

#### 视觉回归矩阵

至少覆盖：

```text
1280×800
1440×900
1728×1117
1920×1080
2560×1440
```

同时验证 DPR 1/2、UI 缩放 100%/125%/150%、中文长名称、Steam Deck 800p、键鼠与手柄焦点。

重点红线：

- 17 张基准场景全部建立新版对照截图。
- 零意外竖排按钮、零底部操作栏裁切。
- 零重复「奇珍」类名称回退。
- 零失焦输入框及弹窗鼠标事件穿透。
- 普通功能图标通过单色轮廓测试。
- 标题、背包、任务、交易、衣橱、对话共享同一套 Token 和控件规范。

---

# 3.5 全工程模块全景盘点、冗余冲突清理与分层收口矩阵

### 3.5.1 真实模块基线与健康度定义

前序仓库统计结果：

| 指标 | 已核实结果 |
|---|---:|
| `src/` JavaScript 文件 | 83 |
| CSS 文件 | 1 |
| JavaScript 总行数 | 671,125 |
| `src/` 总行数 | 683,864 |
| 超过 10,000 行的 JS 文件 | 22 |
| 唯一静态依赖边 | 404 |
| 静态循环依赖 | 0 |
| `main.js` 直接静态依赖 | 53 |
| 入口静态可达 JS | 82/83，含入口 |
| 动态 `import()` | 2 |
| 静态孤立模块 | `systems/RegionalEconomyAndTradeGoods.js` |

原需求中的“约 85 模块”可以作为工程体量描述。正式施工应按实际文件清单管理。

以下矩阵覆盖全部核心功能域，并展开前序记录中能够精确定位的模块。当前保留的审计记录没有逐项列出全部 83 个 JS 文件名，因此不虚构缺失文件名，也不将以下功能域矩阵冒充 83 文件逐行签署清单。

#### 健康度标记

| 标记 | 定义 |
|---|---|
| 🟢 | 已有明确测试证据支持的可复用实现 |
| 🟡 | 有实际实现，但集成、性能或覆盖度仍需治理 |
| 🟠 | 多套实现、职责重叠或接口存在明显风险 |
| 🔴 | 已复现错误、状态丢失、结算错误或关键断连 |
| ⚪ | 当前证据不足以判定完整闭环，需要专项验收 |

健康度针对具体职责。一个系统可以拥有有效的底层算法，同时存在严重的主程序集成问题。

---

### 3.5.2 全工程功能域健康度与收口总表

#### A. 入口、引擎、渲染与世界基础设施

| 模块 | 健康度 | 核心问题与代码证据 | 收口策略 | Tier |
|---|---|---|---|---|
| `main.js` | 🔴 | 输入、启动、世界、UI、存档与扩展回调集中，10246 起主更新，后段持续追加版本逻辑 | 降为启动组合根与生命周期调度 | 0 |
| `engine/SceneRenderer3D.js` | 🟠 | 1318–1475 镜头输入，2838–2965 剖切，3277–3555 战术逻辑 | 拆 Input、Camera、Cutaway、RenderGraph | 0 |
| `engine/PerformanceAndCullingOptimizer3D.js` | 🟠 | 1914–1934 独立快捷键与性能入口 | 保留预算和剖析能力，取消独立输入所有权 | 0 |
| `world/MacroWorldGraph.js` | 🟡 | 7132–7571 宏观采样，9830–9850 墙体线扫 | 保留生成算法，输出统一空间索引 | 0 |
| `world/MicroVoxelDioramaBuilder.js` | 🔴 | 3419 建图，4111–4360 体素顶面，11540–11587 导航高度错配 | Worker 建网，统一物理支撑面 | 0 |
| `world/UnifiedOpenWorldDirector.js` | 🔴 | 10225–10374 多套楼面查询，13278 等更新所有权问题 | 拆为 WorldSession、Streaming、SpatialQuery | 0 |
| `world/AtmosphereAndWeather3D.js` | 🟠 | 1397–1405 日历修改，1656–1667 时间字段，1734–1765 插值 | 只读 WorldClock，保留光照和天气表现 | 0 |
| `world/HeroicMiniatureSculptor3D.js` | 🟠 | 8865 起角色生成，10320 起动作，12712 起资产挂接 | 保留雕塑能力，拆 Rig、Pose、Attachment | 0 |
| `world/CorrelatedNpcAndEnemyGenerator3D.js` | 🟠 | 2676–3287 移动、分离与动态实体逻辑，存在大量近场采样 | 分级 AI、空间索引、统一运动入口 | 0 |
| `world/SmallCrittersAndDropReachability3D.js` | 🔴 | 2747–2761 参数与 `main.js:22011` 错配 | 修复签名并纳入统一 Tick | 1 |
| `world/ProceduralKingdomsAndSettlements3D.js` | 🟠 | 3483–3604 碰撞，23519–23531 取最高楼面 | 输出房间、楼层、Portal、Collider | 0/1 |
| `world/RoadsideAndScenicArchitecture3D.js` | 🟡 | 10719–10740 独立旋转楼面处理 | 迁移到统一建筑物理导出 | 1 |
| `world/FloatingIslandsAndMounts3D.js` | 🟠 | 8683 继承坐骑系统，11616–11676 随行更新 | 分离坐骑基础能力与浮岛扩展 | 1/2 |
| `world/expansions/*` | ⚪ | 景观、附加建筑及扩展世界需逐项验证与世界主循环的耦合 | 按区域、距离、功能动态注册 | 1/2 |
| `dungeons/ProceduralAincradLabyrinth3D.js` | 🟡 | 21018、21049 已有地牢半径判断，截图 10 地图仍需纠正 | 地下城独立 Domain 与楼层地图 | 2 |

#### B. 战斗、角色、规则、数据、任务及叙事

| 模块 / 功能域 | 健康度 | 已核实问题或有效证据 | 收口策略 | Tier |
|---|---|---|---|---|
| `rules/DnD5eCombatAndSpells.js` | 🟠 | 5331–5406 `moveCombatant` 已有规则，主程序忽略部分结果 | 作为基础战斗唯一裁决层 | 0 |
| `rules/expansions/*` | ⚪ | 扩展法术、职业及附加规则需检查重复裁决 | 注册为规则扩展，禁止独立推进回合 | 1 |
| `systems/CharacterCreationAndFaceMorph3D.js` | 🔴 | 2139–2182 角色记录与主程序消费结构断连 | 统一角色记录、创角唯一提交路径 | 0 |
| `data/*` | 🟡 | 注册表、静态内容与运行时状态需分离 | 只读配置、按域分包、构建期校验 | 0/1 |
| `registry/*` | 🟡 | 前序内容测试得到 2,348 个注册条目 | 统一 ID、引用完整性及版本管理 | 0 |
| `ItemReachabilityGraphAuditor.js` | 🟢/🟡 | 2055、2886–2896、3087，可达图结果完整，但存在大量补充绑定 | 保留静态审计，补实机终点测试 | 构建期 |
| `quests/*` | 🟢/🟡 | Quest B27 链的 109 阶段、331 选项通过专项检查 | 保留内容，增加任务状态回放及存档验证 | 0 |
| `narrative/*` | 🟡 | 叙事内容与任务、对话、状态变更需统一事件格式 | 对话只提交叙事命令 | 0 |
| `factions/*` | 🟡 | 势力关系需要与任务、NPC、经济统一读取 | 单一关系账本与事件订阅 | 0/1 |
| `systems/InteractiveNpcDialogueDirector.js` | 🟠 | 1983–2112 有镜头候选能力，主程序未注入必要查询 | 统一对话 Session、关系与镜头适配 | 0 |
| 伴侣、隐式好感与行为 AI 功能域 | ⚪ | 现有证据不足以证明所有数值能影响真实 NPC 决策 | 明确好感写入者及可观察行为结果 | 1/2 |

#### C. 生活、经济与扩展系统

| 模块 / 功能域 | 健康度 | 已核实问题 | 收口策略 | Tier |
|---|---|---|---|---|
| `systems/RegionalEconomyAndTradeGoods.js` | 🟠 | 静态依赖图中唯一孤立 JS | 审查导出及潜在外部入口，决定迁并或归档 | 1 |
| 基础经济与交易 | 🔴 | UI 和主程序存在独立余额及重复扣款 | 唯一经济账本、事务化交易 | 0 |
| 农业与牧业 | 🟠 | 长休时按独立日数处理，与共享日历不一致 | 订阅统一时间区间 | 1 |
| 公会与远征 | 🟠 | `main.js:3618、9245–9290、9337–9338` 分别推进时间 | 统一时间事件及任务合同 | 1 |
| 钓鱼与烹饪 | 🟠 | 与贸易 UI、餐桌、物品数据交叉 | 统一消耗与产出命令 | 1 |
| `systems/TablewareAndDiningPlating3D.js` | 🔴 | 2827 返回 `totalBillGp`，消费端字段不匹配 | 单一餐桌结算事务 | 1 |
| `systems/MiningMetallurgyAndAlchemy3D.js` | 🔴 | 1728–1766 掉落结果被忽略，1839、1857、1896 参数错配 | 单一加工服务、统一 RecipeResult | 1 |
| `systems/WardrobeFashionAndDyeSystem3D.js` | 🟠 | 七槽与 140 款真实存在，挂接、图标、存档断连 | 保留数据与几何，统一装备和图集协议 | 1 |
| `systems/MountingAndAerialFlight3D.js` | 🟠 | 5755 起坐骑能力与浮岛继承逻辑重叠 | 独立 MountedController | 1 |
| `systems/PetCompanionsAndBonding3D.js` | 🟠 | 2403–2415 更新与随行系统可能重叠 | 唯一宠物状态及物理 Tick | 2 |
| `systems/BardicMusicAndInstruments3D.js` | 🟠 | 378–631 乐器元数据，3284–3327 挂点与角色侧重复 | 统一演奏状态、动作注册、Socket | 2 |
| `systems/MaritimeSeafaringAndShips3D.js` | 🔴 | 4047–4058、4146–4203、4402–4418 与主程序字段不匹配 | 航海独立控制器及存档适配 | 2 |
| `systems/LeasablePremisesAndShopkeeping3D.js` | 🔴 | 403–406、448–451、465–468 构建警告，存在回退 | 修复注册表引用，统一租约及家具事务 | 2 |
| 拍卖系统 | 🔴 | `main.js:21160–21178` 读取字段与实际事件不匹配 | 原子化竞价、扣款、发货 | 2 |
| `systems/MultiplayerNetcodeAndSync.js` | 🔴 | 2282、4595–4626 接口与主程序调用错位 | 重建真实连接、权威同步和断线恢复 | 2 |

#### D. UI、音频、平台与存储

| 模块 / 功能域 | 健康度 | 问题 | 收口策略 | Tier |
|---|---|---|---|---|
| `ui/DiegeticHudController.js` | 🔴 | 6837–6965 输入重复，15746–15769 创角错配，16543–16578 图标映射 | 拆 HUD Shell 与细分 View | 0 |
| `ui/V11ExpansionPanelsUI.js` | 🔴 | 11668–11736 联机状态提前宣告 | 仅保留呈现，按扩展动态加载 | 1/2 |
| `ui/GuildFishingCookingTradeUI.js` | 🔴 | 9841–9869、10399–10458、11209–11276 重复业务与事件断连 | 彻底移除 UI 资产写入 | 1/2 |
| `ui/InteractiveDialogueModalUI.js` | 🟠 | 182–301 高层级弹窗，982–996 独立输入 | 统一 ModalManager | 0 |
| `ui/SvgIconsAndTheme.css` | 🟠 | 大量强制覆盖 | Token 化与组件化 | 0 |
| `PolychromeIconLibrary.js` | 🟠 | 多彩程序化资产视觉语义不统一 | 迁移至统一 Glyph Registry | 0 |
| `VoxelIsometricIconRenderer.js` | 🟠 | 全量预热存在集中 CPU 代价 | 移至离线构建 | 构建期 |
| `BakedFantasyArtAtlases.js` | 🟡 | 与实时图标生成职责交叉 | 单一只读 Atlas Manifest | 0/1 |
| `CartographicAtlasAndPortraits.js` | 🟠 | 截图 10 暴露地图状态切换问题 | 对接 MapDomain 和 PortraitProvider | 0/1 |
| `audio/*` | 🟠/⚪ | 音频入口及音乐控制需收敛，当前保留记录不足以确认两套后端是否同时输出 | 建立单一 AudioService 与总线 | 0/1 |
| `platform/SteamPlatformAndSaves.js` | 🔴 | 3777–3803、3881–3888 字段丢失，4263–4296 失败仍成功 | SaveSlotManager + 平台适配器 | 0 |
| `src-tauri/src/main.rs` | 🔴 | 83–120、344–366 临时文件与直接写入风险 | 原子存储事务 | 0 |
| `vite.config.js` | 🟡 | 8–10 `keepNames:true` 是重要兼容约束 | 保留名称，重新设计分包与懒加载 | 构建期 |

---

## 3.5.3 已复现的关键假闭环与状态分裂

### A. 餐桌系统：一次操作产生三次摆盘和两套余额

前序使用真实主程序回调、真实 UI 分发和实际餐桌模块进行测试。

| 指标 | 测试结果 |
|---|---:|
| UI 初始余额 | 360 |
| UI 操作后余额 | 314 |
| 主程序初始余额 | 260 |
| 主程序操作后余额 | 236 |
| 一次上菜触发摆盘次数 | **3 次** |
| 相关账单结果 | 92 / 52 / 52 |

源码链路：

- `main.js:20847–20917` 存在最低 360 余额处理及重复回调挂接。
- `ui/GuildFishingCookingTradeUI.js:9841–9869` 自行扣款、执行摆盘并发送回调。
- `systems/TablewareAndDiningPlating3D.js:2827` 返回 `totalBillGp`。
- 主程序侧消费 `totalPriceGp`、`priceGp`，缺失时回退默认 12。

该缺陷已经超出普通 UI 显示错误，涉及真实经济状态的不一致。

#### 修复契约

```ts
interface PurchaseMealCommand {
  commandId: string;
  actorId: string;
  tableId: string;
  recipeId: string;
  quantity: number;
  expectedRevision: number;
}

interface PurchaseMealResult {
  ok: boolean;
  transactionId: string;
  totalBillGp: number;
  balanceAfterGp: number;
  servingIds: string[];
}
```

唯一执行路径：

```text
UI 提交命令
→ 验证距离、配方、库存及余额
→ 原子扣款
→ 生成一次餐桌结果
→ 发布一次领域事件
→ UI 读取提交后的状态
```

禁止 UI 再次扣款或自行生成资产。

验收要求重复提交相同 `commandId` 100 次，只产生一次实际结算。

---

### B. 拍卖：玩家付钱但结果与商品不一致

`ui/GuildFishingCookingTradeUI.js:11209–11276` 实际发出：

```js
{
  lot,
  finalPriceGp,
  via
}
```

`main.js:21160–21178` 消费不同结构的顶层字段，并存在默认 80 金币回退。

前序测试：

```text
初始余额：9999
UI 余额：9479
主程序余额：9919

UI 扣款：520
主程序扣款：80
主程序未完成对应商品发放
```

必须建立：

```text
竞价资格校验
→ 唯一成交价格
→ 锁定拍卖品
→ 转移货币
→ 转移物品所有权
→ 提交成交记录
```

余额、物品、拍卖状态三者必须在同一事务成功后提交。任一失败均不扣款。

---

### C. 挖矿、冶金与炼药：结果已经计算，主程序未按结果执行

`systems/MiningMetallurgyAndAlchemy3D.js:1728–1766` 返回真实 `yields[]`。

`main.js:21080–21091` 忽略该结果，存在即使产出数组为空仍增加一个物品的执行行为。

此外：

- `MiningMetallurgyAndAlchemy3D.js:1839、1857、1896` 对炉体及加工参数有自身要求。
- `main.js:20948–20955` 的参数传递与之不匹配。
- `GuildFishingCookingTradeUI.js:10399–10458` 存在 UI 已处理操作后继续回调的风险。

统一结果结构：

```ts
interface ProductionResult {
  ok: boolean;
  consumed: ItemAmount[];
  produced: ItemAmount[];
  toolDurabilityDelta: number;
  stationRevision: number;
  elapsedGameSeconds: number;
  reason?: string;
}
```

当 `produced.length === 0` 时，不得凭默认物品 ID 或默认数量补发奖励。

验收覆盖耗尽矿脉、缺少材料、加工失败、库存满、重复点击、关闭面板、读档恢复及加工期间切换场景。

---

### D. 四人联机：展示已经存在，真实联机闭环仍未成立

#### 已核实接口断连

`systems/MultiplayerNetcodeAndSync.js:4595–4626` 返回的是 Bundle：

```js
{
  session,
  transport,
  replicator3D
}
```

而以下主程序路径存在将 Bundle 当作 Session 直接使用的问题：

- `main.js:19683–19702`
- `main.js:21821–21904`
- `main.js:22103–22107`

`MultiplayerNetcodeAndSync.js:2282` 的命令接口为：

```js
submitCommand(type, payload, options)
```

部分调用使用单个对象，存在参数契约错位。

`ui/V11ExpansionPanelsUI.js:11668–11736` 又自行建立 Bundle，存在未完成真实连接即更新 `connected` 状态，以及回调第二参数类型解释错误的问题。

`main.js:24006–24126` 使用硬编码三个 Peer 形成展示场景。

#### 联机能力判定

| 能力 | 当前证据 |
|---|---|
| 联机配置与房间 UI | 已存在 |
| Session、Transport、Replicator 抽象 | 已存在 |
| 展示三个远端角色 | 能通过展示脚本构造 |
| 四个独立客户端真实连接 | 未通过验收 |
| 远端玩家输入实际传输 | 未通过验收 |
| 四端战斗状态一致 | 未通过验收 |
| 物品交易与资产同步 | 未通过验收 |
| 中途加入与断线恢复 | 未通过验收 |
| 跨端完整存档恢复 | 未通过验收 |

当前联机应标记为 **Experimental / 未开放**。

#### 目标联机架构

统一 Bundle 所有权：

```js
const runtime = createMultiplayerRuntime(config);

await runtime.transport.connect();

await runtime.session.joinRoom(roomId);

runtime.replicator3D.bind(worldSession);
```

UI 状态必须来自真实连接事件：

```ts
type ConnectionState =
  | "DISCONNECTED"
  | "CONNECTING"
  | "HANDSHAKING"
  | "SYNCING"
  | "CONNECTED"
  | "RECONNECTING"
  | "FAILED";
```

建议采用主机权威模型：

- 主机负责世界时间、战斗裁决、物品、任务和经济。
- 客户端提交带序号的语义命令。
- 探索移动通过快照与插值呈现。
- 回合制战斗使用按序确认的规则命令。
- 高价值经济操作使用幂等事务。
- 角色外观通过 `appearanceHash` 与版本化装备记录同步。

真实验收至少包括：

1. 四个独立客户端进程进入同一房间。
2. 使用不同输入分别操控四名角色。
3. 完成探索、对话、交易、战斗及拾取。
4. 在 100ms 模拟延迟、2% 丢包下持续运行。
5. 断开任意一个客户端并重新加入。
6. 关键状态哈希最终一致。
7. 关闭全部展示脚本仍能复现完整功能。

---

### E. 任务与物品可达性：静态内容规模不能直接代表游戏闭环

前序已有值得保留的有效结果：

| 检查项 | 实测结果 |
|---|---:|
| Quest B27 链阶段 | 109 |
| 对话 / 任务选项 | 331 |
| 奖励引用检查 | 325 |
| 幽灵奖励引用 | 0 |
| 注册条目 | 2,348 |
| 物品可达图 | 2,124 / 2,124 |
| 补充绑定 | 613 |

`ItemReachabilityGraphAuditor.js:2055、2886–2896、3087` 的图分析可以继续作为内容构建门禁。

但这 613 项补充绑定需要区分真实玩法来源、兼容绑定及纯静态补全。

建议物品闭环进一步拆成五级：

```text
L0：注册表存在
L1：合法来源引用存在
L2：玩家可以真实触发来源
L3：物品可以进入背包并被使用
L4：保存、读取后效果与数量仍然一致
```

任务闭环：

```text
获得任务
→ 读取目标
→ 世界实体或事件产生真实进展
→ 阶段推进
→ 交付
→ 领取一次奖励
→ 存档恢复
```

仅达到 L0/L1 的内容不得继续标注为完整可玩内容。

---

## 3.5.4 V10→V19 历史重复系统合并路线

| 领域 | 当前并存实现 | 目标唯一所有者 | 迁移及废弃策略 |
|---|---|---|---|
| 游戏入口 | `main.js`、HUD 多条开局路径 | `GameLifecycle` | 删除旁路开局行为 |
| 创角 | HUD 旧创角、四步创角、默认角色构造 | `CharacterFactory` | 旧输入仅通过兼容适配器 |
| 战斗 | 规则模块、主程序预测、HUD 移动预算 | `CombatService` | 表现只消费规则结果 |
| 时间 | elapsed 回退、天气、日历、联机时间 | `WorldClock` | 取消独立业务计时 |
| 交易 | 主余额、UI 余额、扩展经济、孤立贸易模块 | `EconomyLedger` | 合并真实交易及价格数据 |
| 库存 | UI 本地数据、角色数据、加工系统发物 | `InventoryService` | 统一消费和产出事务 |
| 任务 | 叙事分支、任务阶段、UI 回调 | `QuestService` | 统一阶段事件与奖励幂等 |
| 角色模型 | Sculptor、创角外观、衣橱局部变换 | `RigAttachmentResolver` | 保留资产生成，收敛骨骼操作 |
| 动作 | 字符串调用、动画注册、实体交互 | `ActionRegistry` | 无效 ID 直接失败 |
| 坐骑 | 基础骑乘、浮岛坐骑、随行更新 | `MountedController` | 浮岛仅扩展移动能力 |
| 图标 | 多彩图标、实时体素、预烘焙图集 | `IconRegistry` | 功能 SVG 与物品 Atlas 双轨 |
| UI | Diegetic HUD、V11 面板、公会 UI、独立对话监听 | `UIShell` + `ModalManager` | 面板只负责视图 |
| 音频 | 主程序音乐控制、场景与音频域各自入口 | `AudioService` | 核实双后端实例和输出后再合并 |
| 世界移动 | 角色直接赋值、导航、楼面吸附 | `KinematicCapsule` | 统一空间约束 |
| 渲染 | Renderer、优化器、Director 多处控制 | `RenderCoordinator` | 唯一提交渲染帧 |
| 存档 | 主程序快照、平台序列化、Rust 存储 | `SaveSlotManager` | 领域快照与平台存储分层 |
| 联机 | 主程序 Bundle、V11 Bundle、展示 Peer | `MultiplayerRuntime` | 移除生产环境展示注入 |

音频和贸易等目录的代码合并不能仅依赖文件名称相似度。特别是音频需先记录 `AudioContext`、主增益总线、循环音乐实例和场景环境音的实际数量，确认职责后再删除旧路径。

建议音频最终结构：

```text
AudioService
 ├── MasterBus
 ├── MusicBus
 ├── AmbientBus
 ├── SfxBus
 ├── DialogueBus
 └── InstrumentBus
```

每种声音拥有稳定 `eventId`，同一背景音乐切换使用交叉淡入淡出。切换 Session 后不允许旧场景环境音继续播放。

---

## 3.5.5 Tier 0 / Tier 1 / Tier 2 分层激活架构

### Tier 0：必须首先打磨完成的核心可玩闭环

```text
启动
 → 标题
 → 新游戏
 → 四步创角
 → 创建存档
 → 出生与探索
 → NPC 对话
 → 接取任务
 → 基础 D&D 5e 战斗
 → 获得战利品
 → 背包装备
 → 基础交易
 → 完成任务
 → 保存
 → 返回标题
 → 继续游戏
```

Tier 0 必须包含：

- 标题、设置及可靠生命周期。
- 单一角色记录、基础种族职业与外观。
- 角色移动、点击寻路、镜头与碰撞。
- 基础世界生成、建筑、必要 NPC。
- 单源时间、昼夜和基础天气。
- 对话、任务、基础战斗及战利品。
- 背包、装备、金币、基础交易。
- 最小可用音乐与音效。
- 正常保存、读取和存档恢复。

Tier 0 不能依赖任意一个 Tier 1/2 扩展模块已经初始化。

### Tier 1：生活系统及成熟扩展

| Feature | 激活时机 | 前置要求 |
|---|---|---|
| `farming` | 首次进入农场或获得农具 | WorldClock、Inventory |
| `husbandry` | 首次拥有牧场设施 | Farming、实体生命周期 |
| `fishing` | 接近有效钓点并交互 | 水域数据、库存 |
| `cooking` | 首次打开烹饪设施 | RecipeService |
| `dining` | 首次使用餐桌 | Economy、InteractionSocket |
| `mining` | 首次发现有效矿脉 | 空间查询、库存 |
| `metallurgy` | 首次打开冶炼设备 | Mining、RecipeService |
| `alchemy` | 首次进入炼药设施 | RecipeService |
| `guilds` | 首次访问公会 | Quest、Economy |
| `wardrobe` | 首次打开衣橱 | Rig、Inventory、Atlas |
| `mounts` | 首次获得坐骑 | Physics、InputContext |
| `regionalTrade` | 首次进入区域贸易 | EconomyLedger |

### Tier 2：高耦合、高风险扩展

| Feature | 当前建议 | 解除门控条件 |
|---|---|---|
| `maritime` | 默认关闭 | 船体、舵手、地图及存档闭环 |
| `eightIslands` | 默认关闭 | 八岛 ID 与真实航线完整映射 |
| `shopkeeping` | 默认关闭 | 租金、员工、货物、家具、读档一致 |
| `auction` | 默认关闭 | 成交、扣款、发货原子化 |
| `companions` | 按需启用 | 唯一更新、关系与行为闭环 |
| `instruments` | 按需启用 | 动作、音频、手部 Socket 一致 |
| `floatingIslands` | 默认关闭 | 独立空间域和飞行控制通过 |
| `deepDungeon` | 默认关闭 | 楼层导航、地图、掉落与恢复通过 |
| `multiplayer` | Experimental | 四端真实同步测试通过 |

关闭扩展时保留其已有存档数据。对于玩家已位于船上、浮岛或深层地下城的历史存档，必须按存档需求加载对应模块，或进入明确的兼容恢复流程。

禁止关闭 Feature 后直接丢弃资产、宠物、房屋、岛屿进度等数据。

---

## 3.5.6 FeatureFlags 与动态 `import()` 工程设计

当前入口静态可达 82/83 个 JS 模块，只有两个动态 `import()`。整个工程需要从依赖图层面改变加载边界。

建议新增：

```text
src/features/
├── FeatureRegistry.js
├── FeatureFlags.js
├── FeatureLoader.js
├── FeatureLifecycle.js
├── FeatureDependencies.js
└── FeatureSaveAdapters.js
```

### A. 静态定义、动态实现

```js
export const featureDefinitions = {
  wardrobe: {
    tier: 1,
    dependencies: ["inventory", "rig"],
    load: () => import(
      "../systems/WardrobeFashionAndDyeSystem3D.js"
    )
  },

  maritime: {
    tier: 2,
    dependencies: ["physics", "inventory"],
    load: () => import(
      "../systems/MaritimeSeafaringAndShips3D.js"
    )
  },

  multiplayer: {
    tier: 2,
    dependencies: ["session", "commands"],
    load: () => import(
      "../systems/MultiplayerNetcodeAndSync.js"
    )
  }
};
```

增加动态入口时必须同步清除 `main.js`、聚合导出文件和其他静态依赖链中的旧引用，否则同一个扩展仍会进入首包。

### B. Feature 生命周期契约

```ts
interface GameFeature {
  id: string;

  initialize(ctx: FeatureContext): Promise<void>;

  activate(): Promise<void>;

  suspend(): void;

  serialize(): unknown;

  restore(snapshot: unknown): Promise<void>;

  dispose(): Promise<void>;
}
```

```ts
type FeatureState =
  | "DISABLED"
  | "UNLOADED"
  | "LOADING"
  | "READY"
  | "ACTIVE"
  | "SUSPENDED"
  | "FAILED"
  | "DISPOSED";
```

运行规则：

1. 同一 Feature 的并发加载共用一个 Promise。
2. 初始化前检查依赖图及循环引用。
3. 注册事件、Worker、资源和 UI 时统一绑定所属 Session。
4. 加载失败只影响该扩展，不能导致整个世界主循环退出。
5. 场景卸载时释放实例、监听、GPU 资源与运行时缓存。
6. JS 模块动态导入后通常仍驻留模块缓存，`dispose()` 的重点是释放活动实例和资源。
7. 从暂停状态恢复时禁止重复注册监听器。

### C. 不允许扩展反向侵入核心系统

```ts
interface FeatureContext {
  sessionId: string;
  clock: ReadonlyWorldClock;
  inventory: InventoryCommands;
  economy: EconomyCommands;
  spatial: SpatialQueries;
  events: DomainEventBus;
  ui: UIRegistration;
  resources: ResourceScope;
}
```

禁止扩展：

```js
mainGame.gold += 100;
window.addEventListener("keydown", handler);
scene.add(untrackedObject);
requestAnimationFrame(independentGameLoop);
```

统一调整为：

```js
context.economy.submit(command);
context.ui.registerAction(action);
context.resources.track(mesh);
context.events.subscribe(event, listener);
```

`FeatureContext` 应只提供模块所需的最小能力，避免一个扩展拥有任意修改整个游戏状态的接口。

---

## 3.5.7 统一领域命令、事件与状态所有权

建议建立三层协议：

```text
Command：玩家或系统希望执行的操作
Result：规则裁决及事务执行结果
Event：已经成功发生的领域事实
```

示例：

```ts
interface GameCommand {
  commandId: string;
  actorId: string;
  sessionId: string;
  expectedRevision: number;
  type: string;
  payload: unknown;
}

interface CommandResult {
  ok: boolean;
  code?: string;
  committedRevision: number;
  events: DomainEvent[];
}
```

领域状态唯一所有者：

| 数据 | 唯一写入者 |
|---|---|
| 金币及交易记录 | `EconomyLedger` |
| 物品数量与所有权 | `InventoryService` |
| 角色生命及战斗资源 | `CombatService` |
| 角色位置 | `CharacterMotor` |
| 日历及游戏时间 | `WorldClock` |
| NPC 关系 | `RelationshipService` |
| 任务阶段 | `QuestService` |
| 装备与外观 | `EquipmentService` |
| 世界存档 | `SaveSlotManager` |
| 当前 UI 模态 | `ModalManager` |
| 联机会话 | `MultiplayerRuntime` |

所有跨领域交易使用统一协调器提交。

例如拍卖成功涉及货币、库存、拍卖品三个领域。若其中一个领域无法提交，整次操作必须回滚，UI 不得提前显示成交成功。

---

## 3.5.8 扩展模块重新开放的验收门槛

| 检查维度 | Tier 0 | Tier 1 | Tier 2 |
|---|---|---|---|
| 真实玩家入口 | 必须完整 | 必须完整 | 必须完整 |
| UI 字段契约 | 零错误 | 零错误 | 零错误 |
| 命令重复执行 | 零重复结算 | 零重复结算 | 零重复结算 |
| 存档往返 | 完整保真 | 完整保真 | 完整保真 |
| 关闭后资源释放 | 必须 | 必须 | 必须 |
| 前序依赖 | 无扩展强依赖 | 仅必要核心服务 | 显式声明并校验 |
| 性能影响 | 满足第一部分预算 | 激活前后独立测量 | 单独压力测试 |
| 展示脚本依赖 | 禁止 | 禁止 | 禁止 |
| 失败隔离 | 核心错误阻止发布 | 可自动禁用扩展 | 可自动禁用扩展 |
| 可用性标记 | 正式 | 已通过 / 未开放 | 已通过 / Experimental |

### 核心闭环最终验收剧本

在全部 Tier 1、Tier 2 功能关闭的条件下执行：

```text
1. 冷启动进入标题
2. 新建指定种子战役
3. 完成四步创角
4. 验证身世、外观、能力值
5. 使用 WASD 和点击寻路探索
6. 与 NPC 对话并接取任务
7. 进入一次真实回合制战斗
8. 获得并装备战利品
9. 出售物品并核验金币
10. 完成任务并领取奖励
11. 手动保存
12. 返回标题
13. 继续游戏
14. 核对角色、任务、金币、物品及时间
```

建议至少覆盖 10 个世界种子、3 个典型种族体型、3 个基础职业配置，并在 macOS 浏览器与 Tauri WKWebView 分别执行。

随后逐个启用 Tier 1、Tier 2 功能，重复核心剧本，并记录新增模块对首包、帧耗时、内存、存档大小和状态一致性的影响。

### 3B 阶段最终工程结论

《烬冠之门》目前最需要保留的是已经形成规模的世界生成能力、角色资产、规则内容、任务数据、生活系统模型及局部有效算法。最需要重构的是各模块之间的集成关系和状态所有权。

后续施工必须遵守以下五条约束：

1. **一份领域数据只有一个权威写入者。**
2. **UI 只负责展示与提交意图，不自行结算游戏资产。**
3. **所有图标通过稳定资产 ID 映射，运行时取消集中批量生成。**
4. **核心可玩闭环独立成立，扩展系统通过明确契约激活。**
5. **截图展示、注册表存在、按钮可点击、静态引用可达，均不能单独代表完整玩法已经交付。**

只有完成真实入口、规则执行、结果反馈、状态持久化、资源释放和再次进入的完整验证，一个功能模块才具备正式开放条件。

---

# 第四部分：面向大规模并行 Neon Subagent 的分 Wave 施工拆解与执行总蓝图

> **项目**：《烬冠之门》Chronicles of the Cinder Crown V19  
> **施工基线**：`1f9604198cf0042491d91e7c4d5693892a1ef40e`  
> **工程范围**：83 个 JavaScript 文件、1 个 CSS 文件、683,864 行源码，以及 Vite、Tauri 2、测试和美术资产管线。  
> **施工规模**：6 个 Wave、48 个独立 Work Package、6 个串行集成包，共 **54 个工作包**。  
> **建议并发度**：每 Wave 7–9 个 Neon Subagent，随后由一个 Integrator 统一接入。

本部分中的新增目录、接口、测试脚本及验收命令均为施工目标。当前仓库并未预先具备这些新增设施，须由对应工作包创建。源码证据、缺陷复现及性能基线沿用前三部分审计结果。

---

# 4.1 总体施工战略

## 4.1.1 六阶段路线图

```text
Wave 0  基建止血与契约冻结
        ↓
Wave 1  性能止血、启动瘦身、世界调度
        ↓
Wave 2  控制、时间、入口、存取档、核心闭环
        ↓
Wave 3  地形、建筑、角色、动作、船只、镜头物理
        ↓
Wave 4  UI Design System、HUD、双轨美术资产
        ↓
Wave 5  全工程收口、扩展激活、联机、发行验证
        ↓
Release Candidate
```

| Wave | 核心交付 | 并行实现包 | 串行集成包 | 放行条件 |
|---|---|---:|---:|---|
| 0 | 可测量、可回滚、存档不丢 | 7 | 1 | 基线、契约、存档测试成立 |
| 1 | 启动轻量化与性能止血 | 8 | 1 | 标题不跑世界，性能显著改善 |
| 2 | Tier 0 完整核心可玩闭环 | 8 | 1 | 新游戏至读档完整贯通 |
| 3 | 全链路空间约束 | 9 | 1 | 地形、建筑、人物、镜头回归通过 |
| 4 | 统一视觉与图标资产 | 7 | 1 | 17 场景视觉验收通过 |
| 5 | 扩展玩法与发行验证 | 9 | 1 | 全量回归及发行门禁通过 |
| **合计** | | **48** | **6** | **54 个工作包** |

### 优先级定义

| 等级 | 含义 | 处理规则 |
|---|---|---|
| P0 | 数据丢失、不可玩、核心性能、输入和规则错误 | 未解决不得通过对应阶段闸门 |
| P1 | 架构债、严重穿模、扩展断连、视觉一致性 | 进入发行候选前解决 |
| P2 | 精细调优、装饰品质、非关键扩展 | 可延后，但必须明确门控状态 |

---

# 4.2 并行防冲突架构

## 4.2.1 核心原则：一份文件在同一施工阶段只有一个写入者

当前工程最危险的并行施工方式，是同时派遣性能、控制、时间、UI、存档、角色和世界 Agent 修改 `src/main.js`。

该文件已经集中承载数万行逻辑。即使 Git 没有产生文本冲突，也极易出现：

- 重复注册系统。
- 新旧 RAF 同时执行。
- 旧快捷键继续响应。
- 世界时间重复推进。
- 存档字段相互覆盖。
- UI 与业务分别扣款。
- 重复 `dispose()` 或资源遗留。

因此采用三段式流程。

```text
阶段 A：Contract Owner
    独占共享接口与 Schema
    冻结版本并提供测试夹具
              ↓
阶段 B：Parallel Workers × 7~9
    独立新模块 / 独占旧模块
    独立测试与适配器
    禁止直接修改 main.js
              ↓
阶段 C：Single Integrator
    合入工作包
    唯一修改 main.js 的角色
    替换旧调用、删除重复入口
    执行整体验收
```

### 同 Wave 全局保护文件

以下文件默认由本 Wave 的 Integrator 独占，只有矩阵明确授权时例外。

```text
src/main.js
index.html
package.json
package-lock.json
vite.config.js
src-tauri/Cargo.toml
src-tauri/Cargo.lock
src-tauri/tauri.conf.json
src/contracts/**
```

共享契约冻结期间 Integrator 同样不得自行改变契约语义。需要先结束并行批次，由 Contract Owner 统一升级版本。

### Worker 允许做的事情

- 阅读全部仓库源码。
- 新建自己名下的模块、适配器和测试。
- 修改明确划归自己的旧模块。
- 提交具体接入说明。
- 提供可复制的 `main.js` 接入片段及删除位置。

### Worker 禁止做的事情

- 修改其他工作包拥有的文件。
- 为方便接入自行修改 `main.js`。
- 自行修改公共类型、存档 Schema 或依赖版本。
- 全仓格式化、批量改名或调整无关 import。
- 复制其他业务模块形成临时替代实现。
- 用硬编码成功结果绕过尚未打通的功能。
- 删除用户已有未跟踪文件或覆盖已有审计文档。

---

## 4.2.2 Shared Contracts：冻结契约清单

由 **WP-00-01** 首先创建并冻结。项目保持 JavaScript 技术栈，使用 `.d.ts`、JSDoc 和运行时校验共同约束接口，无需先进行全项目 TypeScript 迁移。

| 契约文件，位于 `src/contracts/` | 核心导出 | 强制约束 |
|---|---|---|
| `Lifecycle.d.ts` | `GameLifecycle`、`WorldSession` | Session 唯一生命周期 |
| `Commands.d.ts` | `GameCommand`、`CommandResult` | 命令 ID、版本、幂等 |
| `Events.d.ts` | `DomainEvent`、`EventBus` | 事实事件与命令分离 |
| `Features.d.ts` | `GameFeature`、`FeatureContext` | 依赖、加载、销毁 |
| `Input.d.ts` | `GameAction`、`InputContext` | 统一输入消费 |
| `Time.d.ts` | `WorldClockState`、`TimeInterval` | 唯一世界时间 |
| `Save.d.ts` | `SaveEnvelope`、`SaveResult` | 数据保真、迁移、校验 |
| `Spatial.d.ts` | `SurfaceSpan`、`SupportHit`、`Collider` | 米制、Y 向上、多层支撑 |
| `Character.d.ts` | `CharacterRecord`、`BodyProfile` | 创角记录与体型真值 |
| `Rig.d.ts` | `RigDefinition`、`AttachmentProfile` | 骨骼、Socket、服装 |
| `Interaction.d.ts` | `InteractionSocket`、`ActionRequest` | 预约、对齐、释放 |
| `Combat.d.ts` | `CombatMoveResult` | 移动规则、剩余预算 |
| `Economy.d.ts` | `TransactionResult`、`ProductionResult` | 唯一扣款及产出 |
| `UI.d.ts` | `ModalSpec`、`DisplayItem`、`ViewBinding` | 展示模型、焦点、增量更新 |
| `Assets.d.ts` | `IconManifest`、`ResourceHandle` | 资产 ID 与释放所有权 |
| `Multiplayer.d.ts` | `NetworkRuntime`、`ConnectionState` | 真实连接与同步 |
| `Performance.d.ts` | `FrameSample`、`BudgetProfile` | 统一性能口径 |
| `contract-lock.json` | 版本、文件摘要、兼容范围 | 防止并行施工期间漂移 |

### 契约冻结示例

```json
{
  "contractVersion": 1,
  "units": {
    "length": "meter",
    "time": "second",
    "angle": "radian",
    "currency": "gp"
  },
  "coordinates": {
    "up": "+Y",
    "characterForward": "+Z",
    "actorOrigin": "feet"
  },
  "stateOwnership": {
    "money": "EconomyLedger",
    "time": "WorldClock",
    "movement": "CharacterMotor",
    "save": "SaveSlotManager"
  }
}
```

金额的具体精度应依据现有货币体系在冻结阶段明确，涉及小数时统一使用最小货币单位的整数表示。

### 零接口猜测协议

当 Worker 遇到未定义字段时：

```text
发现契约缺失
→ 提交 Contract Change Request
→ 附调用位置、真实输入、期望输出
→ 使用当前冻结版本继续独立工作
→ Contract Owner 统一决定
→ 更新契约版本及所有受影响测试
```

禁止 Agent 分别发明 `gold`、`goldGp`、`balance`、`money` 等平行字段。

---

## 4.2.3 工作区与文件所有权管理

推荐每个 WP 使用独立 Git Worktree，基于同一个冻结提交创建。

```bash
git worktree add -b neon/wp-01-03 \
  ../dod-wp-01-03 <FROZEN_BASE_SHA>
```

每个 WP 独立输出：

```text
tests/wp/WP-01-03/**
docs/engineering/handoffs/WP-01-03.md
artifacts/WP-01-03/**
```

这些路径自动归对应 WP 独占，不在后续每张矩阵重复列出。

建议由 WP-00-02 建立逐包所有权声明：

```json
{
  "id": "WP-01-03",
  "wave": 1,
  "write": [
    "src/engine/RenderBudget.js",
    "src/engine/ShaderQuality.js"
  ],
  "readOnly": [
    "src/main.js",
    "src/contracts/**"
  ],
  "contractVersion": 1
}
```

Coordinator 在派单前展开所有目录通配符，并检测任意两张写入清单的交集。

同一 Wave 出现非空交集时，必须拆出独立适配器、重新分配旧文件或改为串行子阶段。

---

# 4.3 Wave 0 → Wave 5 全量施工包总览矩阵

## 矩阵阅读约定

- 以下路径默认相对于 `src/`，仓库根目录文件使用 `/` 开头。
- `+` 表示建议新增文件或专属目录。
- `{A,B}.js` 表示两个明确文件。
- `I0–I5` 分别代表对应 Wave 的串行 Integrator。
- `并` 表示满足前置条件后可与同 Wave 其他非重叠 WP 并行。
- `串` 表示必须单独执行。
- 每包额外拥有自己的 `tests/wp/<WP-ID>/` 与 Handoff 文档。
- 原始记录未保留精确文件名的历史模块，由 Wave 0 清单解析后冻结归属，禁止依据猜测路径修改。

---

## Wave 0：基建止血与契约立桩

| WP-ID | 级别 | 模块域 | 核心目标 | 独占写入文件 | 依赖 | 并行 |
|---|---|---|---|---|---|---|
| WP-00-01 | P0 | 契约 | 冻结公共类型、Schema、所有权 | `+contracts/**` | 基线 | 串，最先 |
| WP-00-02 | P0 | 工程审计 | 模块清单、依赖图、写入冲突检查、测试总调度 | `/scripts/engineering/**`、`/engineering/**` | 00-01 | 并 |
| WP-00-03 | P0 | 性能 | FrameProbe、CPU/GPU/DOM 基准 | `+diagnostics/**`、`/scripts/perf/**` | 00-01 | 并 |
| WP-00-04 | P0 | 存档 | 修复字段丢失、伪成功与旧档保护 | `platform/SteamPlatformAndSaves.js`、`+save/LegacySaveAdapter.js` | 00-01 | 并 |
| WP-00-05 | P0 | 服务骨架 | CommandBus、EventBus、FeatureRegistry | `+core/**`、`+features/**` | 00-01 | 并 |
| WP-00-06 | P0 | 展示隔离 | Showcase 数据、Headless 帧限制隔离 | `+dev/showcase/**`、`+dev/HeadlessPolicy.js` | 00-01 | 并 |
| WP-00-07 | P0 | 回归 | 核心流程、历史档、截图与测试夹具 | `/tests/fixtures/**`、`/scripts/regression/**` | 00-01 | 并 |
| **I0** | P0 | 集成 | 接入探针、守护存档、隔离展示代码 | `main.js`、`/package.json`、必要构建文件 | 以上全部 | 串 |

---

## Wave 1：P0 性能止血与启动瘦身

| WP-ID | 级别 | 模块域 | 核心目标 | 独占写入文件 | 依赖 | 并行 |
|---|---|---|---|---|---|---|
| WP-01-01 | P0 | 启动 | 标题轻量舞台、按需 Boot | `+app/BootCoordinator.js`、`+title/**` | I0 | 并 |
| WP-01-02 | P0 | 渲染器 | Retina、阴影、抗锯齿、后处理 | `engine/SceneRenderer3D.js`、`+engine/RenderBudget.js` | I0 | 并 |
| WP-01-03 | P1 | Shader | 水体、地形、微浮雕、Bloom 质量档 | `+engine/shaders/**`、`+engine/ShaderQuality.js` | I0 | 并 |
| WP-01-04 | P0 | NPC | AI 分级、真实裁剪、减少高度采样 | `world/CorrelatedNpcAndEnemyGenerator3D.js`、`world/SmallCrittersAndDropReachability3D.js` | I0 | 并 |
| WP-01-05 | P0 | 世界调度 | 消除重复 Tick、世界预算 | `world/UnifiedOpenWorldDirector.js`、`+simulation/**` | I0 | 并 |
| WP-01-06 | P0 | 建图 | Worker、分帧建模、Chunk 流送 | `world/MicroVoxelDioramaBuilder.js`、`world/MacroWorldGraph.js`、`+workers/**` | I0 | 并 |
| WP-01-07 | P0 | 资产 | 阻止全图标预热、按需资源队列 | `+assets/LazyAssetQueue.js`、`+assets/IconLoadPolicy.js` | I0 | 并 |
| WP-01-08 | P0 | 资源与原生端 | WKWebView、资源登记、泄漏治理 | `+resources/**`、`engine/PerformanceAndCullingOptimizer3D.js`、`/src-tauri/tauri.conf.json` | I0 | 并 |
| **I1** | P0 | 集成 | 替换旧 RAF 调用链、动态加载与分包 | `main.js`、`/index.html`、`/vite.config.js` | 以上全部 | 串 |

---

## Wave 2：控制、时间、入口与 Tier 0 核心闭环

| WP-ID | 级别 | 模块域 | 核心目标 | 独占写入文件 | 依赖 | 并行 |
|---|---|---|---|---|---|---|
| WP-02-01 | P0 | 输入 | Context Stack、快捷键、手柄 | `+input/**` | I1 | 并 |
| WP-02-02 | P0 | 移动镜头 | WASD、点击寻路、镜头阻尼、自动接近 | `+controllers/**`、`engine/SceneRenderer3D.js` | I1 | 并 |
| WP-02-03 | P0 | 时间 | WorldClock、暂停、休整、天气 | `+time/**`、`world/AtmosphereAndWeather3D.js` | I1 | 并 |
| WP-02-04 | P0 | 生命周期 | 标题、战役草稿、四步创角统一 | `+app/{GameLifecycle,CampaignDraft,CampaignFactory}.js`、`systems/CharacterCreationAndFaceMorph3D.js` | I1 | 并 |
| WP-02-05 | P0 | 存档 | 多槽、迁移、原子写入 | `+save/**`、`platform/SteamPlatformAndSaves.js`、`/src-tauri/src/main.rs` | I1 | 并 |
| WP-02-06 | P0 | Session | 完整销毁与跨局隔离 | `+app/{WorldSession,WorldSessionTeardown,SessionTransitionCoordinator}.js` | I1 | 并 |
| WP-02-07 | P0 | 规则 | 战斗权威结果、任务与对话闭环 | `rules/DnD5eCombatAndSpells.js`、`systems/InteractiveNpcDialogueDirector.js`、`+domain/combat/**`、`+domain/quests/**` | I1 | 并 |
| WP-02-08 | P0 | 经济库存 | 统一金币、库存、装备、基础交易 | `+domain/economy/**`、`+domain/inventory/**` | I1 | 并 |
| **I2** | P0 | 集成 | 移除旧输入、时钟、创角及存档旁路 | `main.js`、`ui/DiegeticHudController.js`、`ui/InteractiveDialogueModalUI.js` | 以上全部 | 串 |

---

## Wave 3：全链路穿模根治

| WP-ID | 级别 | 模块域 | 核心目标 | 独占写入文件 | 依赖 | 并行 |
|---|---|---|---|---|---|---|
| WP-03-01 | P0 | 地形 | 最终体素支撑面、多层 Surface | `world/MicroVoxelDioramaBuilder.js`、`+physics/SurfaceRegistry.js` | I2 | 并 |
| WP-03-02 | P0 | 建筑 | OBB、门洞、楼层、家具碰撞 | `world/ProceduralKingdomsAndSettlements3D.js`、`world/RoadsideAndScenicArchitecture3D.js`、`+physics/BuildingPhysics.js` | I2 | 并 |
| WP-03-03 | P0 | 移动物理 | Capsule Sweep、Ground Snap、导航 | `+physics/{SpatialWorld,KinematicCapsule,CharacterGrounding}.js`、`world/UnifiedOpenWorldDirector.js` | I2 | 并 |
| WP-03-04 | P1 | 骨架 | 17 种族、Pivot、Socket、42 动作注册 | `world/HeroicMiniatureSculptor3D.js`、`+physics/RigAttachmentResolver.js` | I2 | 并 |
| WP-03-05 | P1 | 时装 | 140 件 Shell、Body Mask、拟合缓存 | `systems/WardrobeFashionAndDyeSystem3D.js`、`+physics/GarmentFitResolver.js` | I2 | 并 |
| WP-03-06 | P0 | 实体交互 | InteractionSocket、座位、坐骑、乐器 | `+physics/InteractionSocket.js`、`world/FloatingIslandsAndMounts3D.js`、`systems/BardicMusicAndInstruments3D.js` | I2 | 并 |
| WP-03-07 | P1 | 动态单位 | NPC 分离、宠物编队 | `+physics/LocalAvoidance.js`、`world/CorrelatedNpcAndEnemyGenerator3D.js`、`systems/PetCompanionsAndBonding3D.js` | I2 | 并 |
| WP-03-08 | P1 | 航海 | 船体碰撞、水线、舵手对齐 | `systems/MaritimeSeafaringAndShips3D.js`、`+physics/HullCollision.js` | I2 | 并 |
| WP-03-09 | P0 | 镜头 | Spring Arm、近裁面、多层剖切 | `engine/SceneRenderer3D.js`、`+physics/CameraCollision.js`、`+engine/CutawayController.js` | I2 | 并 |
| **I3** | P0 | 集成 | 接通物理与角色、交互、相机调用 | `main.js`、`controllers/PlayerMovementController.js`、必要跨域适配器 | 以上全部 | 串 |

---

## Wave 4：UI Design System 与双轨图标资产重构

| WP-ID | 级别 | 模块域 | 核心目标 | 独占写入文件 | 依赖 | 并行 |
|---|---|---|---|---|---|---|
| WP-04-01 | P1 | Design System | Token、字体、布局、材质、CSS 收口 | `ui/SvgIconsAndTheme.css`、`+ui/design/**` | I3 | 并 |
| WP-04-02 | P0 | UI 运行时 | ModalManager、焦点、增量绑定 | `+ui/runtime/**`、`ui/InteractiveDialogueModalUI.js` | I3 | 并 |
| WP-04-03 | P0 | HUD | 极简 HUD、标题、创角、衣橱 | `ui/DiegeticHudController.js`、`+ui/hud/**` | I3 | 并 |
| WP-04-04 | P1 | SVG | 奇幻纹章、Registry、静态质检 | `ui/PolychromeIconLibrary.js`、`+ui/glyphs/**`、`/art/glyphs/**`、`/scripts/art/validate-glyphs.mjs` | I3 | 并 |
| WP-04-05 | P1 | 图集 | 616 图标、140 服装离线烘焙 | `VoxelIsometricIconRenderer.js`、`BakedFantasyArtAtlases.js`、`+assets/atlas/**`、`/art/recipes/**`、`/scripts/art/atlas/**`、`/public/art/atlas/**` | I3 | 并 |
| WP-04-06 | P0 | 扩展 UI | 九个奇珍、重复扣款、拍卖事件、面板整顿 | `ui/GuildFishingCookingTradeUI.js`、`ui/V11ExpansionPanelsUI.js`、`+ui/adapters/**` | I3 | 并 |
| WP-04-07 | P1 | 地图与视觉 | 地表/地下地图、肖像、17 场景回归 | `CartographicAtlasAndPortraits.js`、`+ui/maps/**`、`/scripts/visual/**` | I3 | 并 |
| **I4** | P0 | 集成 | 替换旧 UI 入口、图标加载与展示覆盖 | `main.js`、`/index.html`、`/vite.config.js` | 以上全部 | 串 |

对于表中仅保留文件名的图标、地图旧模块，WP-00-02 必须先从真实 83 文件清单解析其唯一实际路径，写入所有权文件。

---

## Wave 5：扩展系统、真实联机与发行验证

| WP-ID | 级别 | 模块域 | 核心目标 | 独占写入文件 | 依赖 | 并行 |
|---|---|---|---|---|---|---|
| WP-05-01 | P1 | 去重 | 音频、旧贸易、遗留模块审计与迁并 | `audio/**`、`systems/RegionalEconomyAndTradeGoods.js`、`+migration/legacy/**` | I4 | 并 |
| WP-05-02 | P1 | 任务规则 | Quest、Narrative、Faction、扩展规则收口 | `quests/**`、`narrative/**`、`factions/**`、`rules/expansions/**` | I4 | 并 |
| WP-05-03 | P1 | 生活玩法 | 农牧、钓鱼、公会、烹饪、餐桌 | `systems/TablewareAndDiningPlating3D.js`、`+extensions/life/**`、冻结清单中的生活模块 | I4 | 并 |
| WP-05-04 | P1 | 制造玩法 | 挖矿、冶金、炼药、产出一致性 | `systems/MiningMetallurgyAndAlchemy3D.js`、`+extensions/crafting/**` | I4 | 并 |
| WP-05-05 | P1 | 商业玩法 | 租屋、家具、经营、拍卖 | `systems/LeasablePremisesAndShopkeeping3D.js`、`+extensions/commerce/**` | I4 | 并 |
| WP-05-06 | P1 | 世界扩展 | 航海八岛、深层地下城、浮岛 | `systems/MaritimeSeafaringAndShips3D.js`、`dungeons/**`、`world/expansions/**`、`+extensions/exploration/**` | I4 | 并 |
| WP-05-07 | P1 | 伴侣与艺术 | 宠物、好感、乐器、坐骑实际闭环 | `systems/PetCompanionsAndBonding3D.js`、`systems/BardicMusicAndInstruments3D.js`、`systems/MountingAndAerialFlight3D.js`、`+extensions/companions/**` | I4 | 并 |
| WP-05-08 | P1 | 联机 | 真实四端同步、恢复、权威状态 | `systems/MultiplayerNetcodeAndSync.js`、`+network/**`、`/scripts/network/**` | I4 | 并 |
| WP-05-09 | P0 | 发行 QA | 全量基准、存档、视觉、原生端门禁 | `/scripts/release/**`、`/tests/release/**`、`/docs/release/**` | I4 | 并 |
| **I5** | P0 | 最终集成 | 按门槛激活扩展、发行候选构建 | `main.js`、`features/**`、构建配置及必要平台配置 | 以上全部 | 串 |

---

# 4.4 逐个 Work Package 详细派单卡片

## 4.4.1 卡片公共执行约定

每张下列卡片与上方同 ID 矩阵行共同构成完整派单。

### 独占与只读约定

- **独占写入**：矩阵对应行的文件及本 WP 专属测试、Handoff。
- **只读依赖**：`src/contracts/**`、`src/main.js`、其余所有未授权源码。
- 每张卡片中额外列出最重要的只读消费端。
- 同 Wave 其他 Agent 的实现尚未合入时使用冻结接口与 Fixture，自测不得冒充跨模块集成通过。

### 标准自测命令

由 WP-00-02 建立以下统一入口：

```bash
node scripts/engineering/run-wp.mjs WP-XX-YY
node scripts/engineering/check-ownership.mjs WP-XX-YY
node scripts/engineering/check-contracts.mjs
```

下文用 `T(01-03)` 指代执行：

```bash
node scripts/engineering/run-wp.mjs WP-01-03
node scripts/engineering/check-ownership.mjs WP-01-03
node scripts/engineering/check-contracts.mjs
```

WP 自测入口应自动加载 `tests/wp/<WP-ID>/`，调用适用的 Node、浏览器、几何、视觉或原生端测试。基础设施尚未落地时，工作包先用自己的 Node 测试文件自测。

---

# 4.5 Wave 0 详细任务卡：先让所有后续工作可验证

## WP-00-01｜Shared Contracts 与接口冻结

**施工内容**

- 创建 17 份公共接口及 `contract-lock.json`。
- 定义长度、时间、角度、货币、楼层、角色根节点标准。
- 建立 `WorldSession`、`SaveEnvelope`、`CommandResult` 的合法与非法 Fixture。
- 明确所有权、可选字段、空值、失败返回、销毁语义。

**只读依赖**：现有 `main.js`、`SteamPlatformAndSaves.js`、`DnD5eCombatAndSpells.js` 及相关实际消费者。

**验收**：17 份契约完整，合法样本全部通过，缺字段、错误单位、非法版本样本全部拒绝。

**自测**：

```bash
node --test tests/wp/WP-00-01/*.test.js
```

**红线**：不得将现有错误字段简单固化为长期协议。旧字段保留在兼容适配层。

---

## WP-00-02｜代码清单、文件所有权与回归调度器

**施工内容**

- AST 扫描真实文件、静态 import、动态 import、循环依赖及孤立模块。
- 输出 `engineering/module-inventory.json`。
- 生成 54 份工作包写入声明。
- 实现目录通配符展开、同 Wave 交集检查、未授权修改检查。
- 建立 `run-wp.mjs`、`run-wave.mjs`、`check-contracts.mjs`。

**验收**：基线复现 83 JS、404 条唯一静态依赖边、82 个入口静态可达 JS；同 Wave 独占写入交集为空。

**自测**：`T(00-02)`，并人工注入两个同时修改 `main.js` 的测试 Ownership，确认工具拒绝。

**红线**：不得为了满足数量指标隐藏源码或忽略新增模块。基线数值只用于确认扫描器准确。

---

## WP-00-03｜FrameProbe 与性能回归平台

**施工内容**

- 为 RAF、Simulation、World、NPC、Animation、Raycast、UI、Render 设置计时区间。
- 记录 `renderer.info.render.calls/triangles`、几何、纹理、Shader Program 数量。
- 记录 JS Heap、长任务、帧间隔、P50/P95/P99。
- 固定默认种子 `CINDER-7042-GORGE` 和坐标 `(0,5)`，复现前序基准。

**只读依赖**：`main.js:10246` 起主循环、`UnifiedOpenWorldDirector.js`、`SceneRenderer3D.js`。

**验收**：

- 可输出连续 3,600 帧结构化样本。
- 无 GPU / 无 Heap 接口时明确记录 `null`。
- 探针自身 CPU 开销目标 ≤0.3ms/帧。
- 跨 Pass 统计不得遗漏阴影及后处理调用。

**自测**：`T(00-03)`。

**红线**：Node 世界构造测试不得报告为真实 GPU FPS。不同基准环境必须独立标记。

---

## WP-00-04｜存档保真与防丢止血

**源码锚点**

- `main.js:5881–5952、6077–6095`
- `SteamPlatformAndSaves.js:3777–3803、3881–3888、4263–4296`

**施工内容**

修复四组 V19 字段的双向转换：

```text
外观 / 衣橱 / 航海 / 租约
```

存储失败必须返回 `ok:false`。保留合法 `0`、`false`、`[]`、空装备槽。

**验收**：四个 Marker 往返 4/4；无 localStorage、配额不足、JSON 截断、版本未知均不伪报成功。

**自测**：`T(00-04)`。

**红线**：禁止直接覆盖真实用户旧档。止血阶段不实施破坏性 Schema 重写。

---

## WP-00-05｜核心服务、命令总线与 FeatureFlags

**施工内容**

- 实现 `CommandBus.execute()`、`EventBus.subscribe()`。
- 实现命令去重、事务结果、订阅释放。
- 实现 `FeatureRegistry`、`FeatureLoader`、依赖检测与状态机。
- 提供 `ResourceScope` 和 Session 归属接口。

**验收**：相同 `commandId` 提交 100 次仅执行一次；并发加载同一 Feature 100 次仅创建一个实例；销毁后订阅归零。

**自测**：`T(00-05)`。

**红线**：Feature Registry 不得静态 import 全部扩展模块。

---

## WP-00-06｜Showcase 与 Headless 行为隔离

**只读锚点**：`main.js:22216–22422、22897–24153、24006–24126`。

**施工内容**

- 提供独立开发展示入口及可重复场景配置。
- 将硬编码远端 Peer、展示专用角色、自动布局覆盖隔离到开发模块。
- 检查并取消影响正式性能回归的 Headless 固定三帧停止策略；相关限制如存在，仅允许通过明确测试参数启用。

**验收**：标准 Headless 回归连续推进 ≥3,600 帧；生产入口不加载展示数据；禁用 Showcase 后能够执行普通玩家路径。

**自测**：`T(00-06)`。

**红线**：不得删除或篡改原始 17 张审计截图。不得使用人工注入场景代替真实功能验证。

---

## WP-00-07｜核心旅程与历史回归 Fixture

**施工内容**

- 建立确定性种子、角色、任务、NPC、库存和时间 Fixture。
- 建立旧档、空背包、死亡角色、染色衣橱、航海和租约测试样本。
- 建立标题与 16 场景的参考截图索引。
- 编写 14 步 Tier 0 真实核心旅程测试。

**验收**：已知缺陷能够在修复前产生明确失败；修复后才转为通过。

**自测**：`T(00-07)`。

**红线**：真实历史档与人工合成样本分开标识。不得将缺失历史样本计为兼容性通过。

---

## I0｜基线集成闸门

Integrator 唯一修改 `main.js`，完成最小化接入：

1. 注册 FrameProbe。
2. 接入存档止血适配器。
3. 隔离展示脚本。
4. 建立工程测试命令。
5. 固定后续 Wave 的性能与功能比较基线。

**放行**：`G0`，详见 4.11。

---

# 4.6 Wave 1 详细任务卡：性能止血与架构降载

## WP-01-01｜轻量标题与分阶段 Boot

**施工内容**

实现：

```js
BootCoordinator.preloadShell()
BootCoordinator.showTitle()
BootCoordinator.loadCampaign()
BootCoordinator.cancelLoading()
```

标题只加载字体、标题背景、必要音频、设置、存档索引。延迟实际世界、AI、建筑及体素构造。

**只读锚点**：`main.js:949–957、5837–5878、10246–10504`。

**验收**：标题阶段 World Tick、NPC Tick、地形 Chunk 构建均为 0；标题可交互目标 <2 秒。

**自测**：`T(01-01)`。

**红线**：不得先同步创建整张地图再将地图隐藏。

---

## WP-01-02｜Retina 与 GPU 渲染预算

**施工内容**

- 对 `SceneRenderer3D.js` 实施渲染质量档。
- 标准档 DPR 初值 1.0。
- 1024 阴影图，按光源、角色和相机变化更新。
- 标准档关闭 Bloom，限制透明 Pass。
- 统一控制 Renderer 和后处理目标的 resize。

**验收**：1440×900 CSS Retina 标准档内部像素约 129.6 万，避免直接按 DPR 2 输出 518.4 万像素；质量切换后旧 RenderTarget 完整释放。

**自测**：`T(01-02)`。

**红线**：不允许仅缩小 Canvas CSS 尺寸伪装性能提升。UI 文本保持设备清晰度。

---

## WP-01-03｜Shader 分级与技术美术降载

**施工内容**

提供质量策略和材质工厂：

```text
LOW      单层地形采样、简化水面
MEDIUM   有限混合、近景法线
HIGH     条件微浮雕、焦散与局部后处理
```

对三平面微浮雕、多层水体、Voronoi 焦散、瀑布、彩虹实施可测量的独立开关。

**只读依赖**：Renderer、地形和大气原有 Shader 定义，旧内联 Shader 由所属文件 Owner 或 Integrator 切换至新工厂。

**验收**：逐特效输出 GPU/CPU 对照；标准档高开销分支实际编译剔除；截图 01 白带与高亮得到改善。

**自测**：`T(01-03)`。

**红线**：禁止每帧修改 Shader Defines、频繁触发重新编译。

---

## WP-01-04｜NPC、动物与 AI 分级调度

**源码锚点**

- `CorrelatedNpcAndEnemyGenerator3D.js:2676、2964、3082、3285–3287`
- `SmallCrittersAndDropReachability3D.js:2747–2761`
- `main.js:22011`

**施工内容**

- 将前序 600 个巡逻实体分为近场、过渡、远场和休眠档。
- AI 决策与可视动画分频。
- 缓存支撑高度及空间格版本。
- 修正生物 `dt,context` 参数契约。

**验收**：固定基准下 NPC 高度查询量相对前序减少 ≥80%；远场不可见实体不执行完整骨骼更新；任务 NPC 状态不丢失。

**自测**：`T(01-04)`。

**红线**：不得通过删除 NPC、取消任务生成或冻结近场 AI 获得性能收益。

---

## WP-01-05｜世界 Tick 唯一调度与预算

**源码锚点**：`UnifiedOpenWorldDirector.js:10225–10374、12125–12134、13278`。

**施工内容**

```js
scheduler.register({
  id: "npc",
  interval: 0.1,
  budgetMs: 1.2,
  update
});
```

统一实体 Tick、分帧缓存、远场任务、延期队列、宠物及随行更新归属。

**验收**：

- 任意实体在一个物理 Tick 内更新次数 ≤1。
- 600 NPC 基准下世界 CPU 从前序稳定阶段约 83–87ms 向 ≤3ms 目标收敛。
- 单次任务超预算可追踪、可延期。

**自测**：`T(01-05)`。

**红线**：物理、事务、任务奖励、战斗裁决不能因预算不足被静默丢弃。

---

## WP-01-06｜宏观建图、体素 Worker 与 Chunk 流送

**源码锚点**：`MacroWorldGraph.js:7132`；`MicroVoxelDioramaBuilder.js:3419、3946–4360`。

**施工内容**

- 生成纯数值 Chunk 数据。
- Worker 输出 TypedArray 与 Transferable Buffer。
- 主线程分帧创建 BufferGeometry。
- 出生区优先、远处延期、过期任务取消。
- 将下一阶段需要的最终高度及占据体信息预留在传输协议中。

**验收**：相同种子生成数据摘要一致；切换种子不混入过期 Chunk；常规主线程建网提交单帧目标 ≤3ms。

**自测**：`T(01-06)`。

**红线**：禁止在 Worker 中传输 Three.Scene、Mesh、Material 等不可直接结构化克隆的运行时对象。

---

## WP-01-07｜图标与资产按需加载

**施工内容**

实现 `LazyAssetQueue`，支持可见项优先、取消、去重、有限并发及预取。

针对前序 616 个图标强制预热约 214ms 的路径，取消生产环境集中预热。

**验收**：标题栅格化图标数 0；打开背包只准备首屏可见资产与有限预取；关闭面板取消未开始任务。

**自测**：`T(01-07)`。

**红线**：不能将整批同步工作简单放入一个 `setTimeout()`，那仍会造成长任务。

---

## WP-01-08｜WKWebView 与资源生命周期

**施工内容**

- 实施 WebGL2 能力检测及质量降级。
- 建立几何、材质、纹理、RenderTarget、事件和 Worker 资源登记。
- 追踪此前 `dispose()` 后残留的宠物、矿业、餐桌根节点。
- 校验 macOS 窗口 resize、失焦、恢复、WebGL 上下文丢失。

**验收**：前序残留三个根节点和两个矿脉 Mesh 均从 Session 场景清除；循环卸载 50 次后资源数量趋于稳定。

**自测**：`T(01-08)`，另需真实 WKWebView 运行记录。

**红线**：禁止销毁仍由其他 Session 或标题舞台持有的共享资源。

---

## I1｜性能集中接入

必须移除旧代码中的重复世界更新、重复随行更新、强制预热和标题后台世界运行路径。

`vite.config.js:8–10` 的 **`keepNames:true` 必须保留**。

输出包含：

- 首包依赖图。
- 主 JS 原始与 gzip 体积变化。
- Node 世界 CPU 比较。
- 浏览器与 WKWebView 分开的性能记录。
- 场景节点、Draw Calls、Triangles、资源计数变化。

---

# 4.7 Wave 2 详细任务卡：核心体验闭环

## WP-02-01｜InputContextStack 与全设备输入

只读锚点 `main.js:6679–6789、6964–7113`，HUD `6837–6965`。

实现优先级：

```text
ModalUI > Dialogue > CombatTargeting
> Combat > Ship > Mounted > Exploration
```

建立键位重映射、输入捕获、焦点清零、手柄死区和事件消费。

**验收**：1,000 次弹窗操作零输入泄露；失焦恢复零卡键；W/E/F 不再触发未授权世界功能。

**自测**：`T(02-01)`。

**红线**：不得新增独立全局监听器规避 InputRouter。

---

## WP-02-02｜角色移动、点击寻路与镜头

只读锚点 `main.js:7116–7326、10154–10180、10512–10547`。

实现：

- `camForwardXZ`、`camRightXZ`。
- WASD 接管导航。
- 路径请求序号及过期拒绝。
- 交互自动靠近、距离与视线复检。
- 右键轨道旋转及滚轮阻尼。
- 物理接口适配，Wave 3 替换为正式胶囊求解。

**验收**：四个镜头朝向按 W 均正确；对角速度误差 ≤1%；取消路径 ≤1 Tick；不可达交互触发数 0。

**自测**：`T(02-02)`。

**红线**：禁止直接修改 Mesh 作为角色权威位置。

---

## WP-02-03｜WorldClock 与昼夜节律

重点处理 `main.js:16736–16787、9245–9290、9337–9338` 对应消费链，以及天气 `1397–1405、1656–1667、1734–1765`。

实现唯一绝对游戏秒、暂停 Token、跨日结算与显式休整。

**验收**：

- 60 现实秒推进 3,600 游戏秒。
- 长休严格推进 28,800 秒。
- 彻底消除日历 14→15.3333 的重复推进。
- 模态停表及嵌套关闭测试全部通过。

**自测**：`T(02-03)`。

**红线**：天气不得继续独立修改共享日历。禁止使用 `elapsed * .08` 回退世界时钟。

---

## WP-02-04｜商业级入口、单套创角与战役工厂

重点处理创角 `2139–2182`、HUD `15746–15769`、`main.js:1930–1945、20200–20287` 的记录错配。

实现 `CampaignDraft` 和唯一 `CharacterRecord` 生产器。旧创角入口仅保留兼容数据适配能力。

**验收**：

- `origin_border_hunter` 开局保持原身世。
- 自选属性、外观、出生点、金币完整传递。
- 创角返回上一步保留全部草稿。
- 修改种子不会提前构建正式世界。

**自测**：`T(02-04)`。

**红线**：禁止回退固定等级 3、固定身世或用默认记录覆盖玩家选择。

---

## WP-02-05｜SaveSlotManager 与原子建档

重点处理平台 `3777–3803、3881–3888、4263–4328` 及 Rust `83–120、344–366`。

实现：

- 多战役、手动槽、3 个自动槽、2 个快速槽。
- V1–V19 迁移器注册表。
- 完整性校验、事务版本、备份恢复。
- 原生端同目录唯一临时文件与原子替换。
- 浏览器端 IndexedDB 事务。

**验收**：四个 Marker 完整；磁盘写入中断保留旧档；100 次保存读取一致；合法空状态无损。

**自测**：

```bash
node scripts/engineering/run-wp.mjs WP-02-05
cargo test --manifest-path src-tauri/Cargo.toml
```

**红线**：未知旧版本只读保护，禁止迁移失败后直接用新档覆盖。

---

## WP-02-06｜WorldSessionTeardown 与跨局隔离

实现完整 Session 生命周期，包括输入、任务、资源、事件、网络、UI、世界、计时器和保存事务屏障。

**验收**：同种子连续创建 A、B 两个角色，衣橱、NPC、任务和金币相互隔离；标题往返 50 次无旧 Session 活动。

**自测**：`T(02-06)`。

**红线**：旧 Session 销毁不得中断已经获得持久化授权的保存事务。

---

## WP-02-07｜D&D 5e 战斗与任务对话权威层

重点处理 `DnD5eCombatAndSpells.js:5331–5406`。

实现：

```js
CombatService.move()
CombatService.resolveAction()
QuestService.applyEvent()
DialogueSession.choose()
```

统一 `moveRemaining` 及移动实际截停结果，任务奖励使用幂等命令。

**验收**：移动失败时动画不越过裁决位置；剩余行动预算一致；任务可接取、完成、领奖且重复交付不得重复发奖。

**自测**：`T(02-07)`。

**红线**：UI 不得独立推演并写回战斗结果。

---

## WP-02-08｜唯一经济账本与库存服务

实现：

```js
EconomyLedger.transact()
InventoryService.transfer()
EquipmentService.equip()
ProductionService.commit()
```

为后续餐桌、拍卖、制造、经营建立通用原子事务。

**验收**：重复命令 100 次仅扣一次款；背包满、余额不足、交易失败不修改任一方资产；金币与物品可完整存档。

**自测**：`T(02-08)`。

**红线**：禁止 UI 余额、主程序余额和领域余额并存。

---

## I2｜Tier 0 核心闭环接入

Integrator 必须实际删除或关闭下列旧入口：

```text
main.js:6964–7113      旧快捷键分发
main.js:7315–7326      不可达仍交互
main.js:9245–9290      重复长休推进
main.js:10154–10180    手柄直接改 Mesh
main.js:16736–16787    elapsed 时间回退
main.js:20200–20287    创角错误结构消费
```

行号仅作为原始基线定位。前序修改后按符号及上下文重新匹配。

集成结束后关闭全部 Tier 1、Tier 2 功能，完成首次正式核心旅程验收。

---

# 4.8 Wave 3 详细任务卡：全链路穿模

| WP-ID | 具体施工任务与只读锚点 | 量化验收 | 自测与红线 |
|---|---|---|---|
| **03-01** | 在 `buildChunkNow:3419`、`4111–4360` 最终占据体阶段导出多层 SurfaceSpan，修改 `NavGrid3D:11540–11587` 高度消费 | 原 145 点误差全部 ≤1cm；20 种子至少 10,000 点 | `T(03-01)`；禁止全部角色统一抬高 0.25m |
| **03-02** | 重构建筑 `3483–3604、23519–23531`，输出 OBB、房间、楼层、门洞与家具碰撞适配 | 标准门、斜墙、关闭门、楼梯测试 1,000 次零错误越界 | `T(03-02)`；旋转建筑禁止直接使用整体世界 AABB 封死门洞 |
| **03-03** | 替换 `getWalkableY:10225–10321` 多套独立判定，统一胶囊扫掠、滑移、台阶、净空与支撑层 | 0.5–12m/s 连续运动零穿墙；30/60/120 FPS 楼层一致 | `T(03-03)`；禁止楼面命中直接跳过墙体检测 |
| **03-04** | `buildCharacter:8865`、`9109–9205`、`10320–10716`、`12712–13406` 统一骨架、42 动作及挂点 | 17 种族 × 3 身高零无效矩阵；42 动作 ID 全部可解析 | `T(03-04)`；禁止 Root 和装备重复缩放 |
| **03-05** | `mountOutfitOnHeroicRig3D:2651–2728` 加入 BodyMask、Shell Offset、局部关节保护与缓存 | 7,140 单件组合；静态可见穿透 ≤3mm；换装 500 次节点稳定 | `T(03-05)`；禁止每帧完整 SDF 拟合 |
| **03-06** | 对接动作 `transitionTo:12475–12503`、座位、骑乘及乐器 Socket；标准化预约和取消 | 42×3×21 姿态样本；接触误差 ≤2cm；每类交互取消 100 次无残留 | `T(03-06)`；未知动作不得静默返回成功 |
| **03-07** | NPC `2676–3287` 和宠物 `2403–2415` 接入统一分离、楼层过滤与随行编队 | 100 个动态单位，持续超 3cm 重叠不超过 0.2 秒 | `T(03-07)`；零重复 Tick，禁止直接传送玩家脚下 |
| **03-08** | 修复船只 `4047–4058、4146–4203、4402–4418`，实现多点吃水、船体扫掠、靠泊和舵手 Socket | 至少 100 条航迹，零穿岸；W 输入实际改变 throttle；舵手站位误差 ≤2cm | `T(03-08)`；禁止只检测船中心 |
| **03-09** | 修复 Renderer `1415–1427、2838–2965、3277–3555`，接入球扫、近裁面和房间剖切 | 多场景 360° 环绕零墙体穿透；可行机位 NPC 脸部可见率 ≥95% | `T(03-09)`；视觉剖切不得删除物理碰撞 |

### I3｜空间统一集成

Integrator 接入顺序：

```text
SurfaceRegistry
→ BuildingPhysics
→ SpatialWorld
→ KinematicCapsule
→ CharacterGrounding
→ Rig / Garment
→ InteractionSocket
→ NPC / Pet / Hull
→ CameraCollision
```

重点修复 `main.js` 中的原有旁路：

- `3054–3128` 分散的地形吸附逻辑。
- `10512–10571` 直接位置插值。
- `20320–20342` 动作参数签名。
- `20847–20863` 座位硬编码偏移。
- `21794–21803` 船只输入字段。
- `21919–21944` 舵手位置与朝向字段。
- `22027–22043` 动作更新参数缺失。

**最终闸门**：物理正确性通过，同时近场运动、避让和碰撞 CPU P95 合计目标 ≤2ms，禁止以明显帧率倒退换取几何正确。

---

# 4.9 Wave 4 详细任务卡：UI 与资产革命

## WP-04-01｜Design Tokens 与 CSS 清理

重构 `SvgIconsAndTheme.css` 中约 392 行涉及 `!important` 的历史覆盖。

建立：

```text
tokens.css
typography.css
components.css
motion.css
accessibility.css
legacy-overrides.css
```

**验收**

- 新组件全部使用统一 Token。
- 4/8px 间距系统。
- 正文对比度 ≥4.5:1。
- 普通控件高度 ≥40px，手柄主要操作目标 ≥44px。
- 新代码零未经批准的 `!important`。
- 正式 UI 零装饰性 Emoji，零 CSS `blur()`、`backdrop-filter:blur()`。

**自测**：`T(04-01)`。

**红线**：不得将现有所有样式直接套上更高优先级覆盖。先迁移组件，再移除旧选择器。

---

## WP-04-02｜ModalManager 与增量 DOM

重构 `InteractiveDialogueModalUI.js:182–301、982–996`。

实现：

```js
ModalManager.open()
ModalManager.close()
ViewBinding.patch()
KeyedList.reconcile()
FocusManager.restore()
```

**验收**：打开三层弹窗 ESC 每次关闭一层；金币更新只改变对应文本；1,000 项列表挂载行数 ≤80；常规 UI 刷新 P95 ≤1ms。

**自测**：`T(04-02)`。

**红线**：禁止高频 `innerHTML` 替换完整面板，禁止新增独立键盘监听器。

---

## WP-04-03｜极简 HUD、标题、创角、衣橱

重点处理 `DiegeticHudController.js:7337、7591、7660–7703、15459–15463、15746–15814、16543–16578`。

**施工任务**

- 五个割裂入口重构为标准标题菜单。
- 单一四步创角 UI。
- 探索、战斗、对话、骑乘和航海 HUD 互斥切换。
- 转台按钮、物品网格和装备缩略图布局统一。
- 衣橱使用真实 `garmentId` 查询图集。

**验收**：探索 HUD 覆盖面积 ≤15%；战斗 ≤25%；1280×800 下零按钮竖排和操作栏裁切。

**自测**：`T(04-03)`。

**红线**：不得再次创建独立角色记录或调用旧创角旁路。

---

## WP-04-04｜轨道一：SVG 奇幻纹章

对 `PolychromeIconLibrary.js` 建立兼容映射，所有新增 Glyph 进入统一 Registry。

**验收**

- `24×24 / 32×32` viewBox。
- `1.5 / 2` 基准描边。
- 单双色、统一安全留白。
- 零装饰性 Emoji。
- 零未批准渐变、滤镜、内嵌位图和外部脚本。
- 生成 16/20/24/32px 联系表供人工审查。

**自测**：

```bash
node scripts/art/validate-glyphs.mjs
node scripts/engineering/run-wp.mjs WP-04-04
```

**红线**：禁止批量随机改变几何、颜色或装饰来伪造图标丰富度。

---

## WP-04-05｜轨道二：离线体素图集与时装染色

将 `VoxelIsometricIconRenderer.js` 的资产生成能力迁移到构建阶段。`BakedFantasyArtAtlases.js` 收敛为运行时 Manifest 加载器。

**施工任务**

- 固定等轴正交镜头、45° 方位和统一灯光。
- 生成基础物品图集。
- 生成真实 140 件服装的几何缩略图。
- 输出主副染色遮罩与固定材质区域。
- 2048² 分页及可见页加载。

**验收**

- 616 项基准图标目录逐项核对，真实注册资产引用完整。
- 140/140 服装有明确资产记录。
- 当前 140 衣映 9 图问题消除。
- 相同几何复用具有明示的变体对应关系。
- 生产打开标题时集中图标生成数 0。

**自测**：

```bash
node scripts/art/atlas/bake.mjs
node scripts/art/atlas/validate.mjs
node scripts/engineering/run-wp.mjs WP-04-05
```

**红线**：禁止预生成 181,440 张颜色组合纹理。禁止为库存中的每个物品创建 WebGLRenderer。

---

## WP-04-06｜扩展面板字段、交易与焦点修复

重点锚点：

```text
GuildFishingCookingTradeUI.js
  265–273
  9841–9869
  9988–10006
  10399–10458
  11209–11276

V11ExpansionPanelsUI.js
  11668–11736
```

实施统一 `DisplayItem`、`PurchaseMealCommand`、`ProductionResult`、`AuctionResult`、`ConnectionState` 消费。

**验收**

- 截图 06 九个「奇珍」全部恢复实际名称。
- 餐桌操作只发出一次购买命令。
- UI 不自行扣款。
- 拍卖成交价从 `finalPriceGp` 准确读取。
- 未连接时不显示已连接。

**自测**：`T(04-06)`。

**红线**：禁止通过默认余额 360、默认成交价 80 或默认账单 12 掩盖缺失数据。

---

## WP-04-07｜地图、肖像与视觉回归

实施：

```js
MapDomainResolver.resolve()
PortraitProvider.get()
VisualScenario.capture()
```

地表、室内、地下城、航海、浮岛各自提供地图数据，地下城默认只显示已探索楼层。

**验收**

- 截图 10 不再出现地表小地图。
- 标题及 16 场景均生成新基准。
- 至少覆盖 1280×800、1440×900、1920×1080 三档，另做高 DPI 和 UI 缩放回归。
- 动态水面、粒子、天气使用固定种子或区域遮罩比较。

**自测**：`T(04-07)`。

**红线**：不得直接修改基准截图来消除差异。视觉变化必须提供前后对照及人工判定。

---

## I4｜视觉集中集成闸门

统一接入 Token、ModalManager、HUD、Registry、Atlas 和地图。

生产 UI 检查：

```text
装饰性 Emoji                 0
CSS blur                     0
未注册核心 Glyph             0
服装资产缺失                  0
默认「奇珍」掩盖错误          0
重复快捷键监听                0
主面板底部裁切                0
展示脚本替代正常入口          0
```

Emoji 检查排除玩家自由输入、合法文字数据和审计文档。Blur 检查针对正式 UI CSS，不误伤 Three.js 自定义图形算法。

---

# 4.10 Wave 5 详细任务卡：扩展重整与真实发行验证

## WP-05-01｜音频、贸易及历史遗留模块去重

**施工内容**

- 审计实际 AudioContext、MasterBus、音乐和环境音实例。
- 建立统一 `AudioService`。
- 对静态孤立的 `RegionalEconomyAndTradeGoods.js` 进行导出、动态引用及真实内容检查。
- 保留有效商品、价格和区域经济数据，迁移至正式交易接口。
- 输出旧接口调用归零报告。

**验收**：每个应用实例只有预期的主音频总线；切换场景 50 次无叠加音乐；交易统一走 EconomyLedger。

**自测**：`T(05-01)`。

**红线**：静态孤立不等同可直接删除。未经真实消费者及内容核查不得移除历史数据。

---

## WP-05-02｜任务、叙事、势力与扩展规则

复核 109 阶段、331 选项、325 奖励引用和 2,124 项物品可达图。

分级审查 613 个补充绑定：

```text
L0 注册
L1 来源引用
L2 实际可触发
L3 可获得并使用
L4 存档后保真
```

**验收**：零幽灵奖励 ID；任务奖励重复发放数 0；所有正式开放核心物品达到 L4；未闭环扩展物品明确门控。

**自测**：`T(05-02)`。

**红线**：禁止为了让可达图变绿而补充没有真实玩法入口的虚拟绑定。

---

## WP-05-03｜农牧、钓鱼、公会、烹饪与餐桌

重点对接 `TablewareAndDiningPlating3D.js:2699、2731–2827`。

实现真实端到端流程：

```text
获得食材
→ 制作
→ 生成料理
→ 入座
→ 点餐结算
→ 摆盘
→ 食用效果
→ 存档
```

农作物、公会合同和牧场统一订阅 `TimeInterval`。

**验收**：一次上菜只摆盘一次；UI 和主余额相同；长休与逐分钟模拟结算一致；零重复产出。

**自测**：`T(05-03)`。

**红线**：不允许增加独立世界时间、自建余额或抢占 UI 所有权。

---

## WP-05-04｜挖矿、冶金、炼药及制作事务

重点修复 `MiningMetallurgyAndAlchemy3D.js:1728–1766、1839、1857、1896`。

统一产出、消耗、耐久、工作台状态和游戏时间。

**验收**：空 `yields[]` 不发物品；资源不足不扣款；库存满无资产消失；重复操作幂等；加工状态可恢复。

**自测**：`T(05-04)`。

**红线**：禁止固定补发一个默认矿物，以及 UI 与后端分别完成同一加工。

---

## WP-05-05｜租屋、家具、经营与拍卖

修复 `LeasablePremisesAndShopkeeping3D.js:403–406、448–451、465–468` 的注册表引用警告，并统一 `validatePlacement:2904` 与实体占据。

建立原子商业事务：

```text
租赁 → 支付 → 获得使用权 → 家具摆放
经营 → 库存变化 → 收益 → 日结算
拍卖 → 成交 → 扣款 → 发货 → 记录
```

**验收**：已知三个导出警告归零；原始拍卖输入 9999、成交价 520 时，结算后为 9479 且得到对应物品；家具撤销和读档碰撞一致。

**自测**：`T(05-05)`。

**红线**：禁止交易失败时只撤销画面而保留扣款。

---

## WP-05-06｜航海八岛、浮岛与深层地下城

重点对接：

- `MaritimeSeafaringAndShips3D.js:2029–2195`
- 平台八岛旧 ID 适配。
- `ProceduralAincradLabyrinth3D.js:21018、21049`

建立明确地图 Domain、区域进入、退出、原地保存、重新加载与返回地表流程。

**验收**：八岛全部具有有效 ID、真实到达点、返回路径及保存记录；深层地下城切层后地图正确；无跨域坐标污染。

**自测**：`T(05-06)`。

**红线**：旧岛屿 ID 不得按数组序号猜测映射。无法确定的记录保留原始数据并报告。

---

## WP-05-07｜伴宠、隐式好感、骑乘与乐器

实现完整的可观察状态链：

```text
互动 → 好感数值变化 → 行为改变
→ 跟随 / 对话 / 演奏 → 存档恢复
```

将骑乘和乐器对接 Wave 3 的 Socket 与动作注册，音频使用冻结 `AudioService` 契约。

**验收**：宠物每物理 Tick 更新一次；好感变化确实影响至少一个可验证行为；所有开放乐器动作存在；上下坐骑与演奏取消后挂点无残留。

**自测**：`T(05-07)`。

**红线**：禁止仅修改好感 UI 数字但不产生任何实际行为结果。

---

## WP-05-08｜真实四端联机

重点修复：

```text
MultiplayerNetcodeAndSync.js:2282
MultiplayerNetcodeAndSync.js:4595–4626
```

规范 Bundle：

```js
const {
  session,
  transport,
  replicator3D
} = createMultiplayerRuntime(config);
```

实现真实连接状态机、主机权威时间与战斗、客户端位置插值、命令序号、重复提交保护及断线恢复。

**验收**

- 四个独立进程或隔离客户端。
- 真实 Transport 连接，无硬编码 Peer。
- 四端完成探索、交易、战斗和拾取。
- 100ms 模拟延迟、2% 丢包下关键状态最终一致。
- 一个客户端断开后重新加入成功。
- 主机、客户端资产与任务状态可核对。

**自测**：

```bash
node scripts/network/four-client.mjs \
  --clients 4 \
  --latency-ms 100 \
  --loss 0.02
```

**红线**：禁止设置假 `connected=true`、注入远端角色、用四个本地对象代替真实客户端。未通过时保持 Experimental 且生产默认关闭。

---

## WP-05-09｜发行 QA 与全量回归

建立正式测试矩阵：

| 环境 | 最低验证 |
|---|---|
| Chrome / Chromium | 正式构建、功能旅程、性能 |
| Safari | WebGL2、输入、字体、存储 |
| macOS WKWebView | Tauri 原生包、Retina、资源生命周期 |
| 1280×800 | 紧凑布局、手柄焦点 |
| 1440×900 Retina | 主性能基准 |
| 1920×1080 | 标准桌面布局 |
| 历史存档 | V1–V19 可获得样本 |
| 联机 | 四端及断线恢复 |
| 长稳运行 | 至少 60 分钟混合游玩 |

**验收**：输出机器可读 JSON、失败截图、性能分位数、存档比较报告及发布阻断清单。

**自测**：`T(05-09)`。

**红线**：测试缺环境时标记 `NOT_RUN` 或 `BLOCKED`，禁止写成 PASS。

---

## I5｜发行候选集成与 Feature 激活

同 Wave 的扩展实现可以并行，**正式激活必须串行**。

```text
Tier 0 基线
→ Tier 1 农牧与制作
→ Tier 1 衣橱、公会、坐骑
→ Tier 2 经营与拍卖
→ Tier 2 航海与地下城
→ Tier 2 宠物与乐器
→ Experimental 联机
```

每启用一个功能域，重新执行核心旅程，并检查帧耗时、存档、内存和新增错误。

某扩展失败时关闭该 Feature，保留已有存档数据和其他已通过功能。

---

# 4.11 六道 Wave 切换闸门与量化验收

## 4.11.1 G0–G5 总表

| Gate | 硬性通过条件 | 阻断情况 |
|---|---|---|
| **G0** | 契约冻结、模块清单、性能基线、4/4 存档 Marker | 存档仍丢失、Probe 不工作 |
| **G1** | 标题世界 Tick 为 0、首屏性能改善、重复更新消除、资源释放 | 启动仍同步全量建图、严重性能倒退 |
| **G2** | Tier 0 完整旅程、控制与时钟全部通过、保存可恢复 | 默认角色覆盖、时间重复、旧档污染 |
| **G3** | 地形、建筑、骨架、服装、动作、船体、镜头回归 | 穿墙、跨层、错误动作或重复 Tick |
| **G4** | 17 场景视觉回归、140 衣真实映射、模态及焦点通过 | 卡片字段错配、UI 资产写入、遮挡裁切 |
| **G5** | 全量构建、真实环境验证、扩展门控、发行回归 | 数据丢失、崩溃、核心不可玩、错误宣告联机可用 |

### 最终性能合同

以下为前序确定的验收目标，不代表当前仓库已经达到。

| 指标 | 标准质量档目标 |
|---|---:|
| 标题可交互 | <2s |
| 默认世界冷启动核心目标 | <3s |
| 实机稳定帧率 | 60 FPS |
| P95 帧耗时 | ≤16.7ms |
| 世界 CPU | ≤3ms |
| GPU 时间 | ≤11ms |
| 近场物理与避让 | ≤2ms |
| 常规 UI 更新 P95 | ≤1ms |
| Draw Calls | ≤220 |
| 可见三角面 | ≤600,000 |
| Shadow Draw Calls | ≤60 |
| 估算 GPU 资源预算 | ≤384MiB |
| 标题世界仿真 Tick | 0 |
| 正式启动批量图标栅格化 | 0 |

CPU 子系统预算有包含关系，禁止将父级与子级耗时直接相加。

### 基准比较约束

固定：

```text
机器型号
macOS 版本
浏览器 / WKWebView 版本
渲染分辨率及 DPR
质量档
世界种子
出生点
摄像机姿态
操作回放
缓存状态
```

冷启动至少重复 5 次，记录中位数及最慢值。帧性能使用预热后至少 3,600 帧，记录 P50、P95、P99。

标题、城镇、瀑布、战斗、衣橱、航海、地下城分别出具结果。不得只选择空旷地图作为最终 60 FPS 证明。

---

## 4.11.2 Coordinator 闸门命令

以下统一脚本由 Wave 0 创建，后续工作包扩展其测试清单。

### 每个工作包提交前

```bash
git diff --check

node scripts/engineering/check-contracts.mjs

node scripts/engineering/check-ownership.mjs \
  WP-03-05

node scripts/engineering/run-wp.mjs \
  WP-03-05
```

### 每 Wave 合并完成后

```bash
node scripts/engineering/check-contracts.mjs

node scripts/engineering/check-ownership.mjs \
  --wave 3

node scripts/engineering/run-wave.mjs \
  --wave 3

npm run build

git diff --check
```

### 核心旅程回归

```bash
node scripts/regression/core-journey.mjs \
  --seed CINDER-7042-GORGE \
  --tier 0 \
  --showcase off
```

### 性能回归

```bash
node scripts/perf/benchmark.mjs \
  --seed CINDER-7042-GORGE \
  --width 1440 \
  --height 900 \
  --frames 3600 \
  --quality standard
```

### 存档回归

```bash
node scripts/regression/save-roundtrip.mjs \
  --versions 1-19 \
  --include-empty-state \
  --include-interrupted-write
```

### 视觉回归

```bash
node scripts/visual/regression.mjs \
  --scenes all \
  --sizes 1280x800,1440x900,1920x1080
```

### 原生端验证

```bash
cargo test --manifest-path src-tauri/Cargo.toml
```

在实际 Tauri 构建环境中执行项目对应的原生构建及 WKWebView 测试入口。Node、Chromium 成功不能自动替代原生端验证。

### 最终发行检查

```bash
node scripts/release/check.mjs \
  --require-core \
  --require-save-integrity \
  --require-performance \
  --require-visual \
  --require-native
```

每条命令必须以非零退出码报告真实失败。任何必需检查为 `NOT_RUN` 时不得自动判定发行通过。

---

# 4.12 Coordinator 派单、合并与失败回滚协议

## 4.12.1 每 Wave 标准调度流程

| 序号 | Coordinator 操作 | 产物 |
|---:|---|---|
| 1 | 记录当前 Git SHA、工作区状态、用户已有修改 | Baseline |
| 2 | 验证上一 Wave Gate | Gate Report |
| 3 | 冻结 Shared Contracts | Contract Lock |
| 4 | 展开文件所有权及通配符 | Ownership Manifest |
| 5 | 检查同 Wave 写入交集 | Conflict Report |
| 6 | 创建各 WP 独立 Worktree | Worker Branches |
| 7 | 并行启动 7–9 个 Neon Worker | Active Work Packages |
| 8 | 收集测试与 Handoff | WP Reports |
| 9 | 对失败 WP 单独返工 | Revised WP |
| 10 | 冻结 Worker 修改，启动唯一 Integrator | Integration Branch |
| 11 | 按依赖顺序合并并接入 `main.js` | Integrated Build |
| 12 | 执行完整 Wave Gate | PASS / FAIL / BLOCKED |
| 13 | 固定下一阶段基线 | Next Wave SHA |

### 同一 Wave 的依赖处理

若两个工作包逻辑互相依赖，例如 WP-03-04 骨架与 WP-03-05 时装：

- 并行实现时均遵循 `Rig.d.ts`。
- 骨架包提供标准骨架 Fixture。
- 时装包使用同一 Fixture 测试。
- 集成后使用真实模块执行联合测试。
- 双方不得为了通过本地测试修改对方的源文件。

如果冻结接口不足以完成实现，拆成 Wave 内的 A/B 子阶段，不强行保持并发。

---

## 4.12.2 Integrator 合并顺序

```text
1. Shared Contracts 与 Schema
2. 纯函数、数据结构及工具
3. 基础服务与 Worker
4. 领域模块
5. 渲染与物理适配器
6. UI 及平台适配器
7. Feature Registry
8. main.js 唯一接入
9. 移除旧调用与重复监听
10. 全量回归
```

Integrator 必须检查：

- 新系统是否真正被调用。
- 旧实现是否仍在幕后执行。
- 输入、时间、物理、渲染是否仍有重复 Tick。
- 是否仍有旧 UI 直接修改资产。
- 动态依赖是否通过其他静态 import 重新进入首包。
- Session 退出时是否完整注销全部新增资源。

**仅新增模块而未接入主程序的工作包，不得标记为集成完成。**

---

## 4.12.3 失败分级与回滚规则

| 失败级别 | 例子 | 处理方式 |
|---|---|---|
| S0 数据破坏 | 存档丢失、重复扣款、资产复制 | 立即阻断合并，恢复已验证代码与测试副本 |
| S1 核心不可玩 | 无法启动、不能移动、战斗卡死 | 阻断下一 Wave，退回对应 WP |
| S2 严重回归 | 帧耗时大幅恶化、穿墙、错误模态 | 冻结功能激活，修复后重测 |
| S3 扩展错误 | 航海、经营、伴宠缺陷 | 关闭对应 Feature，保留数据 |
| S4 视觉轻微偏差 | 少量边距、非核心动效问题 | 登记修复，不掩盖差异 |

### 回滚不变量

1. 每个 WP 保持可独立撤销的提交边界。
2. 每个 Wave 保留一个已通过 Gate 的集成基线。
3. 优先回退问题工作包或关闭 Feature。
4. 共享接口变化必须连同消费者和迁移逻辑一起处理。
5. 不使用全仓强制重置清除用户已有修改。
6. 不删除真实存档、不清空用户数据应付回归失败。
7. 任何修改存档结构的回滚必须维护原始备份及兼容读取。

---

# 4.13 Neon Subagent 标准任务 Prompt 模板

下列模板可直接复制，每次替换方括号内容，并附对应矩阵行及详细任务卡。

```markdown
你是《烬冠之门》V19 工程重构项目的独立 Neon Subagent。

## 任务身份

WP-ID：[WP-XX-YY]
Wave：[0~5]
优先级：[P0/P1/P2]
任务名称：[名称]
工程基线：[Git SHA]
契约版本：[contractVersion]

## 项目背景

Three.js 0.170.0 / WebGL2 / Vite 5 / Tauri 2。
本项目存在约 68 万行源码及大量跨版本叠加系统。

本次任务属于已经冻结接口及文件所有权的并行工程。

你不是唯一正在修改仓库的 Agent。
不得覆盖、回退或重写其他 Agent 和用户的修改。

## 唯一任务目标

[复制本 WP 的具体核心目标]

## 独占写入文件

[逐项列出矩阵授权文件]

此外允许写入：

tests/wp/[WP-ID]/**
docs/engineering/handoffs/[WP-ID].md
artifacts/[WP-ID]/**

## 只读依赖

src/contracts/**
src/main.js
[本任务相关的其他消费者与生产者文件]

除非独占清单明确授权，所有未列入写入清单的文件
均为只读。

## 已核实的源码证据

[粘贴原始文件、符号、行号、复现结果]

行号来自原始审计基线。
施工时根据函数、符号、调用链重新定位，
不得盲目按照旧行号替换文本。

## 必须实现

1. [具体改动]
2. [具体改动]
3. [具体改动]
4. 提供可自动化回归测试。
5. 提供清晰的主程序接入与旧代码移除说明。

## 强制契约

[列出对应 Shared Contracts]

不得自行猜测未定义字段。
发现接口不足时，提交 Contract Change Request，
并继续完成其他不依赖该变更的工作。

## 禁止事项

- 未授权修改 src/main.js。
- 未授权修改 package.json、锁文件和构建配置。
- 修改冻结公共契约。
- 创建第二套时间、输入、库存或货币状态。
- 引入重复 RAF、全局监听或独立世界更新。
- 使用展示数据、固定余额或默认成功伪造闭环。
- 删除已有玩法以换取性能。
- 全仓格式化或重写无关代码。
- 通过清空旧档解决迁移问题。
- 破坏 keepNames:true。
- 在正式 UI 新增装饰性 Emoji 或 CSS blur。

## 量化验收标准

[完整粘贴对应任务卡验收标准]

## 必须执行的自测

node scripts/engineering/run-wp.mjs [WP-ID]
node scripts/engineering/check-ownership.mjs [WP-ID]
node scripts/engineering/check-contracts.mjs

[补充专项测试]

如果环境无法执行某项测试，
必须明确标注 NOT_RUN 或 BLOCKED，
说明原因和仍需验证的内容。

禁止将未执行测试写成 PASS。

## 最终交付格式

1. 修改文件清单。
2. 源码根因与实际改动。
3. 新增或调整的导出接口。
4. 量化测试结果及前后对照。
5. 已执行命令与退出状态。
6. 尚未验证的环境和风险。
7. Integrator 必须接入的位置及代码示例。
8. Integrator 必须删除或停用的旧调用。
9. 回滚方式。
10. 文件所有权检查结果。

完成后停止扩大范围。
```

---

# 4.14 Integrator 专用 Prompt 模板

```markdown
你是《烬冠之门》Wave [N] 的唯一 Integrator。

你拥有本 Wave 的主程序集成权限。

所有并行 Worker 已完成独立开发。
请读取各自 Handoff、测试结果、Ownership
以及冻结的 Shared Contracts。

## 核心职责

1. 验证全部 Worker 的文件所有权。
2. 检查公共契约是否被私自修改。
3. 按依赖拓扑顺序合入各工作包。
4. 在 src/main.js 中集中完成实际调用接入。
5. 移除本 Wave 已被替换的旧实现入口。
6. 检查重复 RAF、监听器、状态写入与资源泄漏。
7. 保持旧存档读取和 keepNames:true。
8. 执行本 Wave Gate 与此前全部核心回归。
9. 输出合并后的真实构建与实测结果。

## 禁止事项

- 不得只导入新模块而保留旧调用继续执行。
- 不得通过删除测试或放宽断言做绿回归。
- 不得用 Showcase 场景替代普通玩家入口。
- 不得未经说明修改前序公共协议。
- 不得通过全仓重置清理用户已有变更。
- 不得将原生端未验证结果报告为通过。

## 本 Wave 集成清单

[复制对应 I0~I5 任务]

## 闸门

[复制对应 G0~G5 验收条件]

## 最终报告

逐包列出：

WP-ID / 合入情况 / 接入符号 / 移除旧路径
/ 单元测试 / 联合测试 / 运行时验证 / 遗留风险。

最终状态只能为：

PASS
FAIL
BLOCKED
```

---

# 4.15 标准 Handoff 交付物

每个 Agent 完成后提交以下结构，便于 Coordinator 自动汇总。

```yaml
wpId: WP-03-05
wave: 3
contractVersion: 1
baseCommit: "<SHA>"

status: READY_FOR_INTEGRATION

filesChanged:
  - src/systems/WardrobeFashionAndDyeSystem3D.js
  - src/physics/GarmentFitResolver.js

exports:
  - GarmentFitResolver
  - buildCoverageMask

integration:
  consumer: src/main.js
  symbol: "<实际接入函数>"
  removeLegacy:
    - "<旧挂接入口>"

tests:
  unit: PASS
  ownership: PASS
  contracts: PASS
  integration: NOT_RUN
  native: NOT_RUN

metrics:
  combinationsTested: 7140
  invalidSockets: 0
  invalidMatrices: 0

risks:
  - "<尚需联合验收的风险>"

rollback:
  - "<独立回退说明>"
```

以上是报告格式示例，具体数值必须由实际执行结果填写。

建议状态严格区分：

```text
NOT_STARTED
IN_PROGRESS
BLOCKED
READY_FOR_INTEGRATION
INTEGRATED
VERIFIED
FAILED
```

Worker 自测通过只进入 `READY_FOR_INTEGRATION`。必须经过 Integrator 接入和真实联合测试才能进入 `VERIFIED`。

---

# 4.16 最终发行 Definition of Done

《烬冠之门》本轮总改造只有在以下条件成立后，才能宣告核心工程整改完成。

| 领域 | 最终要求 |
|---|---|
| 启动 | 标题轻量独立，冷启动目标达成，标题后台无世界仿真 |
| 性能 | macOS Retina 实机按冻结基准验证稳定 60 FPS 目标 |
| 操控 | WASD、点击寻路、镜头、键鼠与手柄逻辑一致 |
| 时间 | 唯一 WorldClock，暂停与休整无重复推进 |
| 入口 | 单一新游戏流程，创角选择完整进入正式角色 |
| 存档 | 旧档保护、原子落盘、无四类 V19 字段丢失 |
| 地形 | 导航与最终可见支撑面一致 |
| 建筑 | 胶囊连续碰撞、门洞、楼层、家具和剖切正确 |
| 人物 | 17 种族、140 服饰、42 动作完成几何回归 |
| NPC | 无重复 Tick、明显重叠及错误跨层分离 |
| 航海 | 舵手、甲板、船体、靠泊与八岛数据闭环 |
| UI | 统一 Design System，极简 HUD、焦点正确、无字段伪装 |
| 图标 | SVG 与离线图集双轨，真实服装与图标对应 |
| 经济 | 所有交易一次扣款、一次发货、失败可回滚 |
| 任务 | 普通玩家可完成真实取得、推进、交付与奖励 |
| 联机 | 正式宣告支持前必须通过独立四端同步 |
| 生命周期 | 重复开局、读档及返回标题无跨局污染和持续泄漏 |
| 工程 | 54 个工作包均有明确结果、测试证据与回滚边界 |

未达标的 Tier 2 扩展可以保持关闭。未达标的 Tier 0 核心功能不能因扩展内容丰富而豁免。

---

# 终章：总施工原则

本次总蓝图的最终目标，是将《烬冠之门》从 V10→V19 长期叠加形成的巨型功能集合，演进为具备稳定技术边界、真实玩法闭环和统一艺术方向的 3D CRPG。

整个改造周期必须坚持以下十条工程不变量：

1. **一个应用只有一个主循环协调器。**
2. **一个实体每个物理 Tick 只能更新一次。**
3. **一个领域状态只有一个权威写入者。**
4. **一个玩家操作只能产生一次实际业务结算。**
5. **一个游戏世界只有一个权威时间源。**
6. **地形、建筑、角色、交互与镜头共享空间约束。**
7. **所有存档变更可校验、可恢复、向后兼容。**
8. **UI 消费真实业务结果，展示脚本与生产逻辑隔离。**
9. **扩展模块必须能够独立加载、暂停、序列化及释放。**
10. **每个 Wave 都以可运行、可验证、可回滚的游戏版本结束。**

**推荐正式执行顺序：**

```text
WP-00-01 冻结契约
    ↓
WP-00-02～07 并行基建
    ↓
I0
    ↓
Wave 1 性能止血
    ↓
Wave 2 核心可玩闭环
    ↓
Wave 3 空间与角色物理
    ↓
Wave 4 视觉与资产重塑
    ↓
Wave 5 扩展重整与发行验证
```

最重要的里程碑是 **Wave 2 结束时，玩家已经能够流畅地从标题进入游戏，创建自己的角色，自由探索，与 NPC 对话，完成任务和战斗，获得装备，安全保存，并在重新启动后继续自己的冒险。**

后续所有扩展玩法都必须建立在这个稳定、真实、可持续演进的核心之上。

---

**《烬冠之门》Chronicles of the Cinder Crown V19 深度源码审计、视觉审计与工程重构总蓝图 · 完**

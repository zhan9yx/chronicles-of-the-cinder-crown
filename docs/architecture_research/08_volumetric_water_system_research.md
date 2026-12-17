# 08 体积水体系统架构调研与方案对比

> **定位**：面向主世界与 *The Seed* 世界模型下一阶段演进的纯客观技术调研与候选架构对比文档。起因为用户检视 `material-lab.html` 水体湾后指出当前水体仍呈“贴图感”，缺乏真水下世界、交互与物理逻辑，要求跳出既有实现给出差异化方案，待配合交互原型（`water-lab.html`）实测后再与 Astra（`01a277a9`）讨论定案。
> **纪律声明**：本文仅陈述经代码与命令核实的客观事实、精确文件路径与行号、工程量级估算及方案权衡；**不预设**任何最终生产 Schema、接口签名或硬编码阈值。所有开放架构分歧均收口至第 6 节，交由用户与 Astra 裁决。
> **调研基线**：仓库提交 `3c67e11`（2026-12-17）。依赖声明 `three: "^0.170.0"`、`@tauri-apps/api: "^2.1.1"`、`vite: "^5.4.11"`、Capacitor `^6.1.2`（`package.json:52-63`）。
> **核查边界**：本隔离 `share` 工作树未安装 `node_modules`，未执行依赖 `three` 的运行时构建或 GPU 实机帧时抓取；所有源码计数均来自本工作树静态扫描，GPU/CPU/内存数值为基于公开管线复杂度与 `RenderBudget.js` 像素预算的估算量级，须在 `water-lab.html` 与目标设备实测校验。

---

## 0. 执行摘要

1. **为什么现在“像贴图”**：仓库当前并存 **4 套**互不统一的水体渲染路径，但全库 `src/` 下 `DepthTexture`、`Reflector`、`SSRPass` 出现次数均为 **0**。所有在用着色器均只做**单薄双面网格 + 标准 Alpha 混合 + 静态顶点深度/标量厚度 + 纯色天空渐变**，既不读取场景深度缓冲也不采样水下折射色彩，既不采样仓库已生成的 PMREM `scene.environment` 也不接收实时阴影；焦散仅叠加在水面自身而非投影到水底；动态涟漪仅涂抹泡沫而不扰动法线与高度；没有真水下体积、半水半空切面与任何流体容积求解器。
2. **与目标参考图及 *The Seed* 的落差**：对照两张主城参考图（微体素城堡基线与阶梯巨城目标），二者均采用**微体素建筑/地形搭配连续光学水面**（而非粗糙不透明体素水块），核心质感来自真实镜面/环境反射、桥墩与岸壁的湿润暗化与实时投射阴影、随水深渐变的透明吸收、紧贴障碍物的泡沫环，以及船只尾迹与远景大气融合。同时，*The Seed* 要求水体从“纯渲染贴片”升级为**具有容积、流向、相变、化学与物理交互的世界子系统**（游泳/浮力/水流推力/浸湿/灭火/结冰/蓄排改道/真水下探索）。
3. **四套差异化候选方案**：
   - **方案 A**：深度缓冲双层光学连续水面 + 真水下体积 + 2.5D 浅水方程（SWE）高度场。画质最贴近参考图，但原生受限于单值高度场，处理多层悬空水体、洞穴含水层与精细容器蓄排需额外分层补救。
   - **方案 B**：真 3D 阶梯体素容积水（8–16 级水深/细胞自动机）+ 光学体素着色器 + 局部涟漪。原生支持筑坝、改道、倒水、多层洞穴与严格体素契合，但在宏大河湖镜面连续性与高落差瀑布顺滑度上存在结构性张力，高分辨率网格下内存与重网格开销显著。
   - **方案 C**：混合多尺度世界水体（宏观光学连续曲面 + 局部 3D 体素容积/容器蓄排 + 共享 `WaterField` 物理/相变层 + 多层粒子/体素瀑布）。兼顾参考图级宏观反射与局部涌现物理，且能直接复用 `WaterLayout` v2 作为声明数据源；代价是双表征边界同步与工程复杂度最高。
   - **方案 D**：屏幕空间流体（SSF）或 GPU 粒子 FLIP/PBF 微尺度流体 + 宏观混合。在 WebGL2（无 Compute Shader）下受限于 FBO 乒乓/排序成本与平台兼容性，不适合作为全图基础水体，主要作为倒水、药剂泼洒与技能水柱等可选微尺度表现层。
4. **既有资产复用率高**：`src/content/` 下共检出 **1,007 处** `waterLayout` 命中（**129 个**文件），包含 **85 个** `version: 2` 布局块、**128 个**凸多边形池体（**113 个**唯一池 ID）与 **119 条**流道（另存 **146 个**历史 `waterFeatures` 文件，其中 **68 个**已同时存在 `waterLayout`）。其核心几何锚点（池廓、底高、液面高、池沿、出水口、落点、流宽）几乎可 **100% 保留为中立声明数据**，无需推翻重做；但 `WaterLayout` v2 缺少流体种类/材质/流量/排水口等语义字段（导致岩浆槽、淬火油槽、靛蓝染缸、盐沼卤池、星辉池等 **16 个**非普通清水池体目前全部被渲染成同一青蓝色 `#429aab`）。

---

## 1. 现状诊断：为什么当前水体仍然“像贴图”

### 1.1 仓库现存的四条并行水体渲染路径

静态扫描 `src/` 可见，仓库并非只有一套水体实现，而是叠加了 4 条不同时期的管线：

| 路径 | 核心文件 | 当前挂载入口 | 定位与职责 | 是否读取深度/折射缓冲 | 是否接入 `SurfaceFrame` |
|---|---|---|---|---|---|
| 1. 设施水具（Fixture） | `src/core/water/WaterLayout.js`、`FixtureLayout.js`、`WaterGeometry.js`、`WaterBatch.js`、`src/engine/shaders/FixtureWaterMaterial.js` | `MaterialChannels.js:173`、`KineticAndWaterDriver.js:161`、`materialLabApp.js:1340` | 喷泉、水井、水槽、染缸等资产内局部水体（`pool`/`jet`/`pour`/`cascade`） | 否 | 是（`FixtureWaterMaterial.js:322`，但忽略温度字段） |
| 2. 主世界开放水面 | `src/engine/shaders/WaterShaderFactory.js` | `src/main.js:1211-1212`（`sharedPropMats`）、`materialLabApp.js:1378` | 河流、湖泊、海洋及瀑布着色器工厂 | 否 | 是（`WaterShaderFactory.js:1114`，但忽略温度字段） |
| 3. 混合流图与瀑布条带 | `src/engine/hybrid/WaterFlowAndCascadeUpgrade.js` | `SceneRenderer3D.js:8016,8086`、`RouteCPackAdapter.js:1377,1484`、`lightingPreviewApp.js:1107` | Vlachos 双相位 UV 流图水面 + 抛物线瀑布条带 + 底部 Sprite 水雾 | 否 | 否（仅 `update(dt, time, windVec, sunDir)`） |
| 4. 遗留四层水体集合 | `src/engine/VoxelMesherAndShaders.js:6105,7262` | `createMultiLayerWaterMaterialSet` / `buildMultiLayerWaterChannelMesh3D` | 河床/焦散/水面/瀑布四层分离网格 + 8 槽动态涟漪缓冲（`L5034`）与 CPU 波高采样 | 否 | 否（读全局 `GLOBAL_WATER_SHADER_UNIFORMS`） |

主渲染循环层面，`SceneRenderer3D.js:9394-9396` 在 `LOW`/`STANDARD` 档位直接调用 `this.renderer.render(this.scene, this.camera)`，在 `HIGH` 档位仅延迟创建 `EffectComposer` + `RenderPass` + 半分辨率 `UnrealBloomPass` + `OutputPass`（`SceneRenderer3D.js:7605-7685`）；`materialLabApp.js:2383` 则直接单次 `renderer.render`，全库未建立不透明场景色彩拷贝（`sceneColor`）或 `DepthTexture` 预通道。

### 1.2 逐项事实核查表（观感与能力缺陷）

| 能力维度 | 当前代码真实行为 | 精确位置 | 为什么人眼会觉得“像贴图”/“没有世界模型” |
|---|---|---|---|
| 场景深度与真实折射 | 全库 `DepthTexture` / `Reflector` / `SSRPass` 命中数为 **0**。所有水面均设 `transparent: true, depthWrite: false` 做标准 Alpha 混合。`WaterFlowAndCascadeUpgrade` 名为“折射混合”，实为与纯色标量 `uBedRefractColor` 做 `mix`。 | `FixtureWaterMaterial.js:289`、`WaterShaderFactory.js:439-440,847-848`、`WaterFlowAndCascadeUpgrade.js:366-374,497-498` | 看不到水下物体随波纹发生的真实光学弯折，也无法感知动态物体（角色、桥墩、落石）插入水面的实时接触深度，视觉上等同于一块半透明着色塑料片。 |
| 深度吸收（Beer-Lambert） | `WaterShaderFactory` 用**静态顶点属性** `aWaterDepth`（`<= 0.01` 时回退 `1.25m`）驱动指数衰减，再与预设浅/中/深三色混合。`FixtureWaterMaterial` **完全忽略** `pool.bottomY` 与 `pool.levelY`，改用固定标量 `uThicknessM`（池 `0.19m`、流 `0.04m`）按边缘距离乘 `mix(0.18, 1.0, edge)`。 | `WaterShaderFactory.js:79,297,335-341`、`FixtureWaterMaterial.js:159,170-173,248` | 无法按视线穿透的真实光程吸收红/绿/蓝光；深井与浅盆的光学厚度一致；水下台阶或沉石不会产生真实的渐变隐没。 |
| 真实反射（平面/SSR/环境探针） | `SceneRenderer3D.js:5558,5905` 与 `materialLabApp.js:1998` 已用 `PMREMGenerator` 生成 `scene.environment`，但**三条新水体着色器均未采样 `envMap`**。`WaterShaderFactory` 仅用 `uSkyColor` 构造两段垂直渐变；`FixtureWaterMaterial` 直接向单一平面颜色 `uSkyColor` 混合；且 `maxFresnel` 被硬性封顶在 `0.42`（LOW）/ `0.54`（MED）/ `0.60`（HIGH），掠射角下也无法达到接近全反射。 | `WaterShaderFactory.js:406-412`、`FixtureWaterMaterial.js:164,179`、`ShaderQuality.js:146,243,340` | 参照 `ref_02_tiered_megacity_target.jpg`，大河与护城河的灵魂是城墙、桥梁、树冠与天空的倒影；纯色渐变 + 低 Fresnel 上限让水面在低视角下发闷、失去镜面立体感。 |
| 实时阴影接收 | 三条新水体自定义 `ShaderMaterial` 均未引入 `shadowmap_pars_fragment`，完全不接收方向光阴影。 | `WaterShaderFactory.js`、`FixtureWaterMaterial.js`、`WaterFlowAndCascadeUpgrade.js` | 桥梁、城堡高墙、树荫投射到岸边后在水面边界突然截断消失，进一步割裂水面与周边微体素建筑的空间融合。 |
| 焦散投影 | `WaterShaderFactory`（仅 HIGH 开启 `USE_VORONOI_CAUSTICS`）将 `3x3` 细胞 Voronoi 焦散**直接加在水面自身 `waterBody` 上**，未重建水底世界坐标，也未投影到河床、沉船或水下角色。`FixtureWaterMaterial` 完全无焦散。 | `WaterShaderFactory.js:235-259,348-358`、`ShaderQuality.js:114,211,308` | 焦散像印在水面薄膜上的静态网格花纹，不会随水底凹凸起伏而变形，也无法照亮潜入水中的物体。 |
| `WaterShaderFactory` 四层名义分离 | `WATER_MATERIAL_ROLES` 声明了 `LAYER1_RIVERBED`、`LAYER2_CAUSTICS`、`LAYER3_SURFACE`、`LAYER4_CASCADE` 四种角色，但 `buildWaterShaderSources` 中 L1/L2/L3 **全部复用同一份 `WATER_SURFACE_FRAGMENT_GLSL`**（仅 `transparent`/`depthWrite`/`polygonOffset` 不同），且 `createWaterMaterialSet` 在 `src/engine/shaders/index.js:151` 之外**零调用**。 | `WaterShaderFactory.js:42-49,751-760,837-854,905` | 名义上的四层渲染并未在 `WaterShaderFactory` 中真正落地。 |
| 岸线泡沫与障碍交互 | `WaterShaderFactory` 仅依赖静态 `aWaterDepth` 触发岸线泡沫；`FixtureWaterMaterial` 仅基于到**凸多边形外边**的顶点距离 `aFlow.y` 与固定落点距离 `aFlow.w`（并在落点插一个顶点 `insertImpact`）。 | `WaterShaderFactory.js:365-375`、`WaterGeometry.js:95-115,138-144`、`FixtureWaterMaterial.js:124-130` | 水池中央若有石柱、踏脚石（如 `c5_bio_brook_stepping_stones_driftwood`）或角色涉水，水面不会绕柱产生接触泡沫或截断涟漪。 |
| 真水下世界与相机切换 | 无水下雾/散射切换、无半水半空水线（meniscus/split-line）、无丁达尔光束、无 Snell 窗口与全内反射。`WaterShaderFactory` 虽然设 `DoubleSide`，片段着色器却**未翻转** `!gl_FrontFacing` 法线（`FixtureWaterMaterial.js:161` 有翻转）。`SceneRenderer3D.js` 仅有地下洞穴雾切换（`L6034`），无水下雾状态。 | `WaterShaderFactory.js:289,850`、`SceneRenderer3D.js:6034-6036,8973-9005` | 镜头潜入水面后只看到一张反向半透明薄片，水下空气感与水上无异，无法承载水下遗迹/洞穴/生态探索。 |
| 物理高度场、涟漪与浮力 | 无 SWE/CA/粒子容积求解器。`VoxelMesherAndShaders.js:5034` 提供 8 槽环形涟漪缓冲，但 `WaterShaderFactory` 片段着色器中 `uDynamicRipples` **仅叠加到 `foamMask`**，未修改顶点高度或 `shadingN`，且 `rip.w`（振幅数值）与 `rp.zw`（方向）除 `> 1e-4` 判活外未参与计算。`MaritimeSeafaringAndShips3D.js:3215,3382` 的 4 点浮力仅限视觉/船体滤波层。 | `WaterShaderFactory.js:377-395`、`VoxelMesherAndShaders.js:5034-5103`、`MaritimeSeafaringAndShips3D.js:3215,3382` | 涟漪不会推开物体、反射波也不会碰壁反弹；无法游泳潜航、筑坝蓄水、挖渠改道或倾倒容器。 |
| 瀑布与水柱几何 | `WaterGeometry.js` 中 `cascade` 幕布半厚封顶 `min(0.035, widthM * 0.05)`（总厚不超过 7 cm）；`jet`/`pour` 为固定解析抛物线封闭管体；`WaterFlowAndCascadeUpgrade.js` 为单层抛物线薄片 + 2–6 个底部 Sprite（`L789-791`）；主世界区块 `MicroVoxelDioramaBuilder.js` 更在固定世界坐标（`z=-22.68..-19.82`、`z=-12.92..-9.52`）硬编码了两条峡谷瀑布与 4 段 `resolveLevelPoolWaterY`。 | `WaterGeometry.js:213-314`、`WaterFlowAndCascadeUpgrade.js:665-806`、`MicroVoxelDioramaBuilder.js:12281-12503` | 侧面观察单薄如纸带；水帘不与阻挡物碰撞分流，也没有多层核心水体/飞沫鞘/雾体积/冲击飞溅。 |
| 河道与区块地形耦合 | `MicroVoxelDioramaBuilder.js:12294` 按 `16m x 16m` 区块生成 `32 x 32`（`0.5m` 步长）单层水平水面网格；`Watercourse.js:55-56` 明确注释“每个 XZ 仅有一个水位答案”，拒绝回折与交叉。 | `MicroVoxelDioramaBuilder.js:12292-12300`、`Watercourse.js:55-83` | 同一 XZ 下的多层水体（如高架渡槽下穿河道、地表湖下潜地下河）无法用单一 `waterAt(x, z)` 表达。 |
| 浸湿、相变与 *The Seed* 联动 | `SurfaceFrame.js:34-44` 与 `EnvironmentSample.js:3-13` 已提供 `ambientC`、`heatC`、`rain01`、`shelter01`、`wind`，但 `WaterShaderFactory` 与 `FixtureWaterMaterial` **均忽略温度字段**。`WaterShaderFactory.js:68-69,707-708` 声明的积雪与结霜衰减 uniform（含 `uFrostRimIntensity`）在运行时**从未被写入**，恒为 `0.0`。`VoxelMesherAndShaders.js:3040-3043` 将潮间带湿润硬编码在海岸沙地 `y = 2.02..2.84m`，不随任意海拔水面或容器动态变化。`MaterialChannels.js:199-207` 仅把 `uWetness` 设为全局 `rain01`。 | `SurfaceFrame.js:34-44`、`WaterShaderFactory.js:68-69,707-708,1007-1108`、`FixtureWaterMaterial.js:322-365`、`VoxelMesherAndShaders.js:3040-3043`、`MaterialChannels.js:207` | 降雪/零下时水面既不结冰也不可行走；涉水上岸不留湿润痕；火焰遇水不生蒸汽；蓄水/排水后岸壁不发生干湿切换。 |
| 非水流体语义缺失 | `WaterLayout.js:12-15` 严格拒绝未声明字段，无 `fluidKind`、`tint`、`temperature` 字段；`FixtureLayout.js:87-90` 返回 v2 布局时未透传 `tint`，导致 `MaterialChannels.js:173` 全部回退到默认 `0x429aab`。 | `WaterLayout.js:12-15,37-43`、`FixtureLayout.js:86-90`、`MaterialChannels.js:173-186` | `magma_spillway_conduit_pool`、`mineral_oil_quench_pool`、`dyeworks_north_indigo_vat` 等非水液体全部以同一青蓝色渲染。 |

### 1.3 `materialLabApp.js` 水体湾的叠加放大效应

用户直接观察的 `material-lab.html` 水体湾（`src/dev/materialLabApp.js:483-533,685-779,1331-1400`）进一步放大了上述问题：

1. **设施池（`water_basin`）**：下池 `3.12m x 1.92m`、实际水深 `0.38m`（`bottomY=0.4`、`levelY=0.78`），上池水深 `0.18m`；`FixtureWaterMaterial` 忽略真实底深且无折射/焦散/环境反射，池底棋盘格湿石（`L702`）只能透过一层均匀的青蓝半透明色看到，毫无光学纵深。
2. **开放水槽（`open_water_surface`）**：仅放置一张 `3.96m x 1.76m`、`28 x 14` 细分的 `PlaneGeometry`（`L1349`），即使切到 `HIGH` 档也强制使用 `WATER_MATERIAL_ROLES.RIVER_SURFACE`（`L1379`），且 `aWaterDepth` 由到矩形四边的距离**凭空合成**（`clamp(0.1 + edge * 1.15, 0.08, 1.15)`，`L1358`）——槽底实际顶面 `y = 0.20m`、水面 `y = 0.54m`（真实水深仅 `0.34m`），中心顶点却上报了 `1.112m` 假深度，且四壁无实时湿润线。
3. **无高差背景与无深度管线**：水槽周围缺少能倒映在水面的高大建筑与桥梁，且 `materialLabApp.js:2383` 无 `DepthTexture` 与 `EffectComposer`，水体在正午平光下几乎退化为“带正弦波纹的半透明蓝片”。

### 1.4 既有正资产（不必推翻的底层基础）

跳出旧实现不等于否定仓库已有的优秀基础设施，新水体系统可直接衔接到：

- **多层柱状支撑面登记表**（`src/physics/SurfaceRegistry.js:19-62`）：`0.25m` 水平栅格、`16m x 16m`（`64 x 64`）区块 CSR 压缩多跨度存储，已定义 `WATER_SURFACE`（4）、`LAVA_SURFACE`（8）、`SUBMERGED_BED`（9）及 5 类 `SpatialDomainId`（`OVERWORLD`、`SUBTERRANEAN`、`FLOATING_ISLAND`、`VESSEL_DECK`、`INTERIOR_INSTANCE`，`src/physics/SurfaceTypes.js:7-13`）。
- **纯数据环境与状态契约**：`sampleEnvironment`（`src/world/EnvironmentSample.js`）、`SurfaceFrame`（`src/core/asset_runtime/SurfaceFrame.js`）、纯数据 `StatusEffects`（`src/domain/world/StatusEffects.js`）以及 `Spatial.d.ts:145` 已预留的 `'swim'` 运动态。
- **离主线程区块 Worker 管线**（`src/workers/VoxelChunkWorker.js`、`FrameUploadQueue.js:139`）：已支持纯 TypedArray Transferable 传递 `waterLayer` 与 epoch 取消机制。
- **分区增量联机与纯 JSON 存档**（`src/contracts/RegionDelta.d.ts`、`Multiplayer.d.ts`、`Save.d.ts`）：已建立基于 `RegionDeltaPatch` + `RegionCheckpoint` 的宿主权威增量同步，以及面向 Steam Cloud / IndexedDB 的无 Three.js 纯 JSON 存档框架。
- **程序化 PMREM 环境探针与静态宏编译守卫**（`SceneRenderer3D.js:5558`、`ShaderQuality.js`）：可直接复用为水体远景与漫反射/镜面 IBL 兜底，并遵循 `ShaderCompileThrashGuard` 零运行时重编译红线。

---

## 2. 目标能力矩阵（对齐 *The Seed* 世界模型与系统涌现）

结合两张主城参考图（`ref_01_voxel_castle_baseline.jpg`、`ref_02_tiered_megacity_target.jpg`）与 *The Seed* 规则驱动开放世界目标，新水体系统的完整目标能力可划分为五大板块：

### 2.1 光学与视觉观感（对齐微体素城堡/巨城参考图）

| 能力项 | 目标表现 | 关键技术要素 | 质量档位降级思路 |
|---|---|---|---|
| 深度吸收（Beer-Lambert） | 浅岸清澈见底、中深泛翡翠/湖蓝、深渊沉暗；随水质预设（山溪、沼泽、地底、卤水、污染、岩浆）与视线入射角变化。 | 采样不透明 Pass `DepthTexture`，重建视图/世界空间真实光程，按三通道消光系数做 `exp(-sigma * opticalPath)`。 | LOW：线性深度近似或静态顶点深度；MED/HIGH：真深度缓冲光程。 |
| 真实折射与色散 | 水下河床、鱼群、角色双腿随波纹法线弯折；水上未入水前景（桥墩、露出水面石块）**不得被错误折射**（避免边缘漏色/ghosting）。 | 拷贝不透明 `sceneColor`；用扰动 UV 先查深度，若采样点浅于水面则回退未扰动 UV；浅水近景可选微弱 RGB 色散。 | LOW：跳过 `sceneColor` 采样或半分辨率无回退；MED：半分辨率带深度校验；HIGH：全分辨率带深度校验。 |
| 多层级反射 | 远景巨城与天空清晰倒映在平静河面（对齐 `ref_02`）；中近景呈现建筑/桥梁/树冠倒影；掠射角遵循物理 Fresnel（`F0 ≈ 0.02` 到掠射 `~0.98`），不再硬截断在 `0.54`。 | **主水面**：单主水平面半分辨率平面反射（带 oblique clip plane）或 Hi-Z SSR；**未命中/副水面/远景**：降级采样 `scene.environment` PMREM 与动态天空穹顶；用正确 ACES tone mapping 与高光软肩替代粗糙 Fresnel 硬截断。 | LOW：PMREM + 天空梯度；MED：SSR（短步进）或低分辨率主平面反射 + PMREM；HIGH：半分辨率主平面反射/SSR + PMREM。 |
| 实时阴影与环境遮蔽 | 桥拱、城墙、树冠在水面及水底同步投射柔和阴影（对齐 `ref_02`）；岸壁交界具备接触暗化。 | 水面接入主方向光 shadow map 采样；水底由不透明 Pass 正常接影并在折射合成前保留。 | LOW：仅水底接影；MED/HIGH：水面与水底双接影。 |
| 岸线与障碍泡沫 | 紧贴一切入水实体（地形、岩石、桥墩、踏脚石、角色、船体）的动态泡沫环与轻柔涌浪（对齐 `ref_01` 下图）。 | 屏幕空间垂直/视线深度差 `sceneDepth - waterDepth` 驱动接触泡沫，叠加流速/涡度与平铺无缝噪声，远距离按屏幕像素足迹抗锯齿衰减。 | 全档保留深度差接触泡沫（LOW 简化噪声层数）。 |
| 水底投影焦散 | 焦散贴合水底凹凸、沉石与水下角色表面，随波浪起伏与日光方向律动，随水深与阴雨/阴影衰减。 | 在不透明水下材质 Pass 或全屏/水面深度重建阶段，用世界坐标沿 `-sunDir` 投影双层平铺无缝焦散纹理（或低开销解析/预烘焙焦散贴图），乘以阴影因子。 | LOW：关闭；MED：预烘焙平铺焦散贴图（单次或双次采样）；HIGH：双层交错 + 微弱色散。 |
| 瀑布、水柱、喷溅与水雾 | 具有立体厚度与分层动感：半透明核心水体 + 外层白水丝缕 + 顶沿翻卷（crest）+ 底部翻涌（plunge boil）+ 体积/软粒子水雾 + 遇石分流飞溅。 | 体积化多壳层（或体素/粒子混合核心）+ GPU 实例化软粒子（读取 `DepthTexture` 消除硬切线）+ 底部环形波源注入。 | LOW：双层壳 + 少量软粒子；MED/HIGH：多层壳 + 实例化飞沫/水雾 + 深度软化。 |

### 2.2 真水下世界

| 能力项 | 目标表现 | 关键技术要素 |
|---|---|---|
| 潜入无缝过渡与半水半空切面 | 第三人称/第一人称镜头横跨水面时，屏幕上半部为空气、下半部为水下，交界处出现细腻折射/弯曲水线（无整屏突兀闪烁）。 | 近裁剪面与水高场求交生成 1D/2D 屏幕水线掩码（或渲染水体前/背面深度差 + Stencil），全屏水下后处理仅作用于掩码下方像素；出水瞬间触发短暂镜头水滴退散（可选）。 |
| 水下体积雾与前向散射 | 随距镜头距离按水体光学预设指数衰减，逆光方向呈现温和 Henyey-Greenstein 前向散射光晕，随水深变暗。 | 全屏/延迟水下后处理通道读取 `DepthTexture` 与相机水深，独立于水上 `scene.fog`；在深海/地底地下河自然过渡到暗域照明。 |
| 丁达尔光束（God-rays） | 阳光穿透水面在浅/中水层形成随波浪摇曳的倾斜光柱。 | 方案 1：半分辨率屏幕空间/深度步进体积光（采样主光 shadow map + 焦散调制）；方案 2：定向透明光锥/交叉面片 + 噪声遮罩（低档/备选）。 |
| Snell 窗口与全内反射（TIR） | 从水下仰望水面，临界角（空气/水 `≈ 48.6°`）以内折射出受波纹扭曲的天空与水上建筑；临界角以外全内反射水下暗景。 | 水面背面渲染（`gl_FrontFacing == false`）翻转法线，按折射率比 `1.333` 计算临界角与 Fresnel，内部采样水下色彩/雾或 SSR。 |
| 水下生态、地形、遗迹与采光 | 支持沉没遗迹（仓库 `RareEncounterCatalog.js` 与 `EmergentQuestsAndLore.js` 已含 `submerged_astronomical_observatory`、`submerged_shipwright_cellar` 等线索）、水草随流摆动、鱼群游弋、生物发光光源穿透水雾。 | 复用现有 `PlantWind` 摆动链路（切换水下低频阻尼）与多点光源/自发光通道；确保水下光源在吸收后处理中正确衰减。 |
| 多海拔湖泊、浮空岛与地下含水层 | 同一世界并存高山堰塞湖、阶梯梯田、主城河道、高架渡槽、地下洞穴暗河与浮空岛瀑布（对应 `SpatialDomainId` 5 域）。 | 水体数据模型禁止假设“全局唯一 `WATER_LEVEL_Y`”或“单 XZ 仅一水位”；允许按域、按连通体或按 3D 槽位同时存在多个重叠海拔的水面。 |

### 2.3 物理与交互

- **动态涟漪与尾迹**：角色涉水/游泳、船只航行（对齐 `ref_02` 帆船尾迹）、箭矢/落石入水、瀑布落点、雨滴均能注入真实波动；波前可传播、叠加、衰减，并在障碍物边界反射（取代当前 8 槽泡沫贴花）。
- **浮力、倾覆力矩与排水**：木筏、箱体、尸体、船只、角色按多采样点浸没深度计算浮力（`F = rho * g * V_sub`）与重心/浮心偏移力矩；大体积入水可产生瞬时位移浪涌。
- **游泳、潜航、阻力与水流推力**：统一驱动 `Spatial.d.ts:145` 的 `'swim'` 状态（涉水减速 -> 齐胸漂浮 -> 自由游泳/下潜 -> 氧气/体力与淹溺）；急流与瀑布对实体施加水平/垂直推力（可冲落悬崖或推动原木/船只）。
- **筑坝、改道、蓄水、排水与倒水**：玩家在可改造区域放置/炸毁土石阻挡、开启/关闭水闸（对接 `c9_clu_submerged_bronze_sluice` 等既有线索题材与 `KineticAndWaterDriver` actuator）、挖掘引水沟渠或用容器舀水/倒水时，水位与流向能够按质量守恒趋势响应。
- **小尺度容器与水具**：水桶、酒杯、汤锅、喷泉、洗手台、水井、淬火槽、染缸支持真实液位变化（满/半/空）、倾倒/溢流与非水流体区分。

### 2.4 *The Seed* 跨系统涌现

| 联动系统 | 触发条件 | 物理/规则效果 | 既有仓库挂接点 |
|---|---|---|---|
| **浸湿与干燥** | 降雨（无遮蔽）、涉水、瀑布飞溅、倒水、水位回落。 | 受影响表面与角色按高度/时间记录浸湿值；粗糙度降低、漫反射变暗（消除 `y=2.02..2.84m` 硬编码）；导电性上升、木石/坡面防滑下降；在遮蔽或热源/日照下逐步干燥。 | `SurfaceFrame`（`rain01`/`shelter01`/`ambientC`/`heatC`）、`TerrainShaderFactory`、`MaterialChannels`、`StatusEffects` |
| **灭火与蒸汽** | 水体接触火焰、燃烧实体、炽热铁坯/岩浆。 | 按水量与热容熄灭火焰、触发局部蒸汽体积/遮挡视线、生成高温湿热修正；岩浆遇水可触发冷却固化规则（黑曜石/玄武岩）。 | `StatusEffects`、`EnvironmentSample`（`heatSources`）、粒子系统 |
| **结冰与融化** | 局部等效温度低于冰点（含气候、海拔、风寒、冰系法术）；受热源/日照/火系法术融化。 | 表层水先结薄冰后增厚；厚冰在 `SurfaceRegistry` 中注册为**可通行低摩擦支撑面**（阻挡下潜或可击碎落水）；融化后恢复液态并释放浮力。 | `SurfaceRegistry`（动态 span 写入）、`EnvironmentSample`、`StatusEffects` |
| **污染、染色、炼金与生物发光** | 染料、血液、毒液、油污、炼金药剂、魔力泄漏或孢子入水。 | 按流速与扩散系数在连通体/局部网格内传播浓度标量；改变吸收/散射颜色与自发光；油膜漂浮水面且可被引燃；触水实体获得对应状态标签。 | `StatusEffects`、水体光学参数表、`WaterLayout` 特殊池体 |
| **气候、降雨、潮汐与旱季** | 持续暴雨/季风、长期干旱、融雪、海岸潮汐。 | 触发局部水位缓升/淹没低洼、旱季浅溪枯竭露底（仅留干裂河床与残洼）、暴雨加剧河道流速与浑浊度（消光系数上升）。 | `EnvironmentSample`、世界时钟、`DormantRegion.js` 离场推进 |

### 2.5 工程与平台约束（基线核实）

1. **图形 API 与打包目标**：
   - `package.json:54` 声明 `three: "^0.170.0"`，当前全库基于 `THREE.WebGLRenderer`（WebGL2）。
   - `src-tauri/tauri.conf.json:39,50-52` 目标为 `dmg`、`app`、`msi`、`nsis`、`appimage`、`deb`，`macOS.minimumSystemVersion = "13.0"`，且 `longDescription` 明确面向 Steam Deck；`package.json:57-60` 另包含 `@capacitor/android` 与 `@capacitor/ios`。
   - **Tauri 2 WebGPU 现实状态**：Windows WebView2（Chromium）总体可用但受驱动/黑名单约束；macOS WKWebView 需较新系统版本才默认开放，而仓库最低支持 macOS 13.0，且重负载 WebGPU 在部分 WKWebView 场景仍有上下文丢失风险；Linux WebKitGTK（`appimage`/`deb`/Steam Deck）WebGPU 仍高度受限/常禁用。因此 **WebGL2 必须仍是短期必达基线**；远期若演进至 WebGPU，可通过 Three.js `WebGPURenderer` + TSL（双后端自动编译 WGSL/GLSL，自动回退 WebGL2）或极端情况下 Tauri Rust 原生 `wgpu` 承载。
   - 注意：`Three.js` r170 中 `WebGPURenderer` 与 TSL 处于快速迭代期，且仓库已有数万行自定义 GLSL `ShaderMaterial`（`WaterShaderFactory`、`TerrainShaderFactory`、`VoxelMesherAndShaders` 等），**不能**在水体阶段强制一次性迁移全库至 TSL。
2. **帧预算硬约束**（`src/engine/RenderBudget.js:59-120`）：

| 档位 | 目标帧率 / p95 | 内部像素上限 | GPU 总帧预算 | 世界 CPU 预算 | 物理 CPU 预算 | Draw Call 上限 | 透明 Pass 上限 | 显存估算上限 | JS 堆上限 |
|---|---|---|---|---|---|---|---|---|---|
| `LOW` | 60 FPS / 16.7 ms | 1,100,000（约 0.85 DPR） | **9.0 ms** | 2.5 ms | 1.5 ms | 160 | 1 | 256 MiB | 300 MiB |
| `STANDARD` | 60 FPS / 16.7 ms | 2,073,600（1080p） | **11.0 ms** | 3.0 ms | 2.0 ms | 220 | 2 | 384 MiB | 350 MiB |
| `HIGH` | 60 FPS / 16.7 ms | 3,686,400（1440p） | **13.0 ms** | 4.0 ms | 3.0 ms | 350 | 4 | 640 MiB | 500 MiB |

> **关键推论**：在 `STANDARD` 档 `11 ms` GPU 总预算中，地形、微体素建筑、植被、角色、阴影与天空已占去大头，水体渲染+模拟的合理预算份额约为 **1.5–3.0 ms（含 Apple Silicon M1–M3 集显 / Intel Iris Xe 档位需更谨慎）**；在 `LOW` 档 `9 ms` 预算中应控制在 **<= 1.0–1.5 ms**。这意味着任何方案都必须**按档位严格裁剪离屏 Pass 与分辨率**（例如半分辨率折射/反射、按距休眠模拟）。

3. **深度缓冲精度与视锥约束**：
   - 主相机 `near = 0.35m`、`far >= 2600m`（高空飞行时 `>= 3800m`，`SceneRenderer3D.js:5523-5528,6529`），`far / near` 达 `7,400–10,850`。
   - WebGL2 原生支持 `DEPTH_COMPONENT24`（`UnsignedIntType`）与 `DEPTH_COMPONENT32F`（`FloatType`）。标准非线性 `DEPTH_COMPONENT24` 下，理论步长 $\Delta z \approx z^2 / (n \cdot 2^{24})$：在 `z = 10m` 时约 `0.017 mm`，`z = 100m` 时约 `1.7 mm`，`z = 500m` 时约 `4.3 cm`，`z = 1500m` 时约 `38 cm`。切勿退化为 16-bit 深度（误差放大 256 倍）。对 `> 200m` 远景泡沫/浅水吸收应做距离平滑衰减或回退静态岸深；若启用 MSAA 离屏 `WebGLRenderTarget`，需注意 WebGL2 中 `DepthTexture` 与多重采样解析的兼容路径（通常用 `depth` 单独非 MSAA 预通道或 `blitFramebuffer`）。
4. **流式区块、存档与联机约束**：
   - **流式加载**：`16m x 16m` 区块在 `VoxelChunkWorker` 中生成，静态基态水体（河床、初始水位、初始流向）必须可由世界种子确定性重建，**不进入存档**。
   - **存档体量**（`Save.d.ts`）：仅存**相对基态的增量**（如筑坝改变的连通水位、开启的水闸、干涸/污染/结冰标记、容器液位、局部 3D 体素稀疏 RLE 补丁），严禁持久化全图逐格 SWE 浮点高度场或高分辨率 3D 稠密数组；需兼容 JSON 序列化与 Steam Cloud 配额。
   - **联机同步**（`Multiplayer.d.ts`、`RegionDelta.d.ts`）：宿主权威 + 按 `RegionKey` 增量 `RegionDeltaPatch` + 周期 `RegionCheckpoint`。高频视觉涟漪/飞沫由客户端基于共享事件（实体位置/入水脉冲/瀑布源）本地 deterministic 模拟，**不逐帧广播**；真正影响玩法的状态（水位、冰面可通行性、水闸开关、改道拓扑、污染区、浸湿/淹溺 `StatusEffects`）由宿主权威降频（如 2–10 Hz 或事件触发）下发。

---

## 3. 四套差异化候选架构方案

以下四套方案覆盖从“连续光学高度场”到“纯 3D 体素容积”再到“多尺度混合”与“粒子/屏幕空间微尺度”的完整设计谱系，每套均给出核心机制、渲染/物理管线、与参考图和 *The Seed* 的契合度、结构性短板与工程补救。

---

### 3.1 方案 A：深度缓冲双层光学连续水面 + 真水下体积 + 2.5D 浅水方程（SWE）高度场

#### 核心架构
- **几何表征**：宏观河湖海使用随视距分级的连续水面网格（近景 `0.25m–0.5m` 均匀/裁剪图 Clipmap 网格，远景按 2 的幂次抽稀）；`Watercourse` 与区块生成器输出连续水面高度、底深与静态流速。
- **渲染管线（WebGL2）**：
  1. **不透明主 Pass**：渲染地形、微体素建筑、水底、角色与植被至 HDR/RGBA `WebGLRenderTarget`（挂载 `DEPTH_COMPONENT24` 或 `DEPTH_COMPONENT32F` 的 `DepthTexture`）。水底材质在此阶段（或后续水下 Pass）叠加世界坐标投影焦散与动态湿润线（基于水高场而非硬编码 `y=2.02m`）。
  2. **可选反射 Pass（MED/HIGH）**：对当前视野内权重最高的 1 个主水平面渲染半分辨率平面反射（带 oblique near-plane 裁剪，剔除小道具与阴影）；或跳过二次几何渲染，改在屏幕空间对 `sceneColor` 做 Hi-Z SSR。
  3. **色彩拷贝**：`copyTextureToTexture` 或轻量 blit 出 `sceneColor`（`MED` 可降至半分辨率，顺便生成 mip 链供深水浑浊模糊）。
  4. **连续水面双面 Pass**：读取 `sceneColor` + `sceneDepth` + 反射贴图/PMREM + shadow map + SWE/涟漪高度贴图；背面执行 Snell 窗口与全内反射，正面执行深度校验折射、Beer-Lambert 吸收、物理 Fresnel 反射、阴影接收、深度差泡沫与双层法线/Gerstner 波。
  5. **水下全屏后处理 Pass（仅相机靠近或潜入水面时激活）**：结合水线掩码执行半水半空切面、水下指数体积雾、前向散射与半分辨率丁达尔光束。
  6. **瀑布与喷溅**：多层立体化抛物线水幕（内核心 + 外白水丝缕 + 顶沿卷浪）+ 深度软化 GPU 实例化水雾/飞沫粒子。
- **物理与模拟**：
  - **局部滑窗 2.5D SWE / 波动方程（GPGPU Ping-Pong FBO 或 Worker CPU）**：围绕玩家/焦点维护 `128x128` 或 `256x256`（覆盖约 `32m–64m`，格距 `0.25m–0.5m`）的 `RGBA16F` 高度-动量场（`h, hu, hv, terrain_mask`），天然支持涟漪传播、障碍反射、船只尾迹与简单浅水涌浪。
  - **多点浮力与游泳**：CPU 端由解析波（Gerstner）+ 低频 CPU 滑窗读回/镜像高度场驱动；不从 GPU 同步 `readPixels` 阻塞主线程（改用 CPU/Worker 维护粗网格 `64x64` 权威水位，GPU 仅跑高频视觉涟漪）。

#### 优势与结构性短板
- **优势**：
  - 视觉表现最直接逼近 `ref_01` 与 `ref_02`（镜面倒影、宏大河道大气融合、丝滑波纹、细腻焦散与电影级水下）。
  - WebGL2 极其成熟，不依赖 Compute Shader，无海量体素重网格抖动。
  - Draw Call 极省（Clipmap + 单主反射 + 1 个全屏水下 Pass），内存占用可控。
- **结构性短板（必须正视）**：
  1. **单值高度场先天局限**：同一 `(x, z)` 只能存一个水面高，无法原生表达“高架渡槽下穿河流”“多层叠水喷泉”“地表湖下方暗河”“浮空岛瀑布”。
  2. **强质量守恒蓄排与筑坝困难**：滑窗 SWE 在滑出窗口后状态丢失；大尺度筑坝/挖渠改道若跑全图细网格 SWE，CPU/GPU 与存档均会爆炸，且 WebGL2 浮点 SWE 跨端确定性（尤其联机）极难保证。
  3. **瀑布与自由落体水柱非物理**：2.5D 高度场无法描述垂直悬空水柱，瀑布仍需参数化网格与粒子拼接。
  4. **小尺度容器（洗手台/桶/倒水）割裂**：`0.25m–0.5m` 网格远粗于 `0.016m–0.04m` 的资产水具（如 `c11_mch_quench_fume_hood_trough`）。
- **补救措施**：
  - 引入 **2.5D 分层水体域（Layered Water Domains）**：按 `SpatialDomainId` 与垂直不重叠高度带（类似 `SurfaceRegistry` 的 multi-span）拆分为多个独立 SWE/水面 patch，每张 patch 各自有平面反射/SSR 回退。
  - 宏观水位改道用 **有向连通图水池模型（Pool-Weir Graph）** 替代全图 SWE：每个湖/河段/水闸为图节点，仅在事件触发时用极低成本解算流量与平衡水位；局部滑窗只负责动态涟漪。
  - 设施水具沿用 `WaterLayout` v2 独立几何，但升级着色器共享同一 `sceneDepth`/`sceneColor`/PMREM 管线。

---

### 3.2 方案 B：真 3D 阶梯体素容积水（8–16 级水深/细胞自动机）+ 光学体素着色器 + 局部涟漪

#### 核心架构
- **几何与数据表征**：世界水体以真 3D 体素网格存储，每个非空水体素携带紧凑状态（如 1 字节：`4 bit` 水量等级 `0–15`、`3 bit` 流体种类、`1 bit` 活跃/冰封标记；另可选局部 1 字节存浓度/温度或用稀疏表存储）。
- **典型工程参考思路**：类似主流体素沙盒的整数级有限水细胞自动机（CA），但**不做**“无限源块复制”，而是坚持**质量守恒有限水**（下落优先 -> 四向/八向静水压扩散 -> 低成本等压连通均衡），确保筑坝会真实抬高上游水位并使下游断流，挖洞会真实排干水池，倒水会沿台阶真实漫流。
- **渲染管线**：
  1. **贪心合并与斜坡平滑网格化（Worker 离线构建）**：在 `VoxelChunkWorker` 内将相邻同水位/同流体的体素贪心合并为大面片，或对相邻不同水位等级做顶面四角高度插值（消除极端阶梯锯齿，形成顺滑斜坡与瀑布顶沿）。
  2. **光学体素着色器**：彻底抛弃“纯色不透明方块水”，同样接入 `DepthTexture` 深度吸收、折射、SSR/平面反射（对大面积同高度水平面聚合）、焦散投影、阴影接收与局部 `128x128` 涟漪贴图。
  3. **水下与瀑布**：相机落入任意水体素（且 `camera.y < cellWaterTopY`）即触发水下后处理；垂直下落水体素自动生成 3D 立体水柱体积与侧壁流动条纹，底端碰撞固体时自动生成飞沫与泡沫。
- **分辨率与内存量级估算**（以单个 `16m x 16m` 区块、有效含水高度 `32m` 计，假设稠密存储 vs 稀疏垂直列/RLE）：

| 体素水格距 | 单区块 `16m x 32m x 16m` 体素数 | 稠密 2 B/格 | 256 区块（约 `256m x 256m` 活跃区）稠密 | 稀疏 RLE/仅含水子块估算（典型 5–15% 占空） | 特点 |
|---|---|---|---|---|---|
| `1.00 m` | 8,192 | 16 KiB | 4.0 MiB | 0.4–1.0 MiB | 极省，但岸线与小溪阶梯过粗，和 `0.25m` 地形及 `0.04m` 建筑明显错位 |
| `0.50 m` | 65,536 | 128 KiB | 32.0 MiB | 3–8 MiB | 与现有 `MicroVoxelDioramaBuilder` `0.5m` 水面步长一致，工程甜点候选 |
| `0.25 m` | 524,288 | 1.0 MiB | 256.0 MiB | 25–60 MiB | 与 `SurfaceRegistry` 严格对齐，但活跃洪水时重网格与 CA CPU 压力极大 |
| `0.10 m` | 8,192,000 | 16.0 MiB | 4,096.0 MiB | 400+ MiB | 全图不可行，仅限极小局部容器 |

#### 优势与结构性短板
- **优势**：
  - **原生真 3D 与无限涌现**：多层悬空渡槽、地下暗河洞穴、浮空岛瀑布、瀑布背后隐藏洞窟、挖渠引水、筑坝蓄洪、水闸泄洪、倒水灭火、岩浆遇水固化全部由**同一套简单规则**自然涌现，无特例拼接。
  - **天然确定性**：整数水量 CA（固定遍历序/双缓冲分批更新）在单机与跨端联机下**100% 确定性**，无浮点漂移。
  - **水下与结冰极其干净**：体素自带“是否在水中”的精确 O(1) 判定；表层水体素翻转冰封位即成可通行实心块，支持凿冰开洞与分层厚度。
  - **物理与渲染同源**：不存在“视觉水面有水、物理判定没水”的脱节。
- **结构性短板**：
  1. **宏大河湖观感与参考图张力**：在 `ref_02_tiered_megacity_target.jpg` 这种跨度数百米的宏大平滑弯曲河道与广袤海洋上，即使叠加四角插值与光学着色器，纯体素水在斜向岸线、大尺度波浪与远景镜面平整度上仍易暴露网格感；此外，海量微细网格变化会削弱平面反射与远景 LOD 的简洁性。
  2. **大面积“开闸放水/海啸”的算力雪崩**：如果玩家炸开一条大河或连接海洋，数百万体素同时唤醒进入活跃 CA 队列，单帧更新与区块重网格上传会瞬间击穿 `3 ms` CPU 预算；必须依赖“每帧最大活跃格预算 + 延迟波前 + 海洋/大河无限边界隔离”。
  3. **长距离平流与水平衡滞后**：纯邻域 CA 的信息传播速度受限于 `1 格/tick`；若一条 100m 长河以 `0.5m` 格距、10 Hz CA 运行，上游开闸后水位波需 `20 秒` 才传到下游，易出现“阶梯状缓慢爬行”或水池迟迟无法彻底平整（需引入 **8–16 级压力/连通水平面加速算法**）。
  4. **小尺度微体素水具仍需特化**：`0.25m–0.5m` 体素水放不进 `0.08m` 宽的喷泉水柱或 `0.016m` 格距的淬火槽，仍会暴露尺寸不匹配。
  5. **跨区块同步与大面积改道存档**：若允许玩家把一整条河改道 500m，稀疏增量存档仍可能迅速膨胀，且多区块边界 CA 需引入 1 格 halo 锁步或交错棋盘更新。

---

### 3.3 方案 C：混合多尺度世界水体（宏观光学连续曲面 + 局部 3D 体素容积/容器蓄排 + 共享 `WaterField` + 多层粒子/体素瀑布）

#### 核心架构
承认“**单一表征无法同时在 3,000 米宏大河海与 3 厘米喷泉水嘴上都做到最优**”，将水体按**空间尺度与物理可变性**解耦为三层渲染/模拟表达，但在上层用**唯一的 `WaterField` 逻辑接口**对外屏蔽差异（所有物理、AI、相机、*The Seed* 规则只查询/提交 `WaterField`，绝不直接读写底层网格）：

```text
+-------------------------------------------------------------------------+
|               *The Seed* / 物理 / 相机 / AI / 联机 / 存档                 |
|    (仅访问统一接口: WaterField 查询 + WaterEdit / Impulse 命令流)         |
+------------------------------------+------------------------------------+
                                     |
        +----------------------------+----------------------------+
        v                            v                            v
+-----------------------+  +-----------------------+  +-----------------------+
| 层 1: 宏观连续水体     |  | 层 2: 局部 3D 容积水   |  | 层 3: 微尺度水具/容器  |
| (海洋/大湖/主河/渡槽)  |  | (可改造区/洞穴/水闸/   |  | (WaterLayout v2 升级: |
| - 连续光学曲面+Clipmap|  |  梯田/倒水/洪水补丁)   |  |  喷泉/井/槽/缸/桶)     |
| - 连通图 Pool-Weir 水位|  | - 按需激活稀疏 3D CA  |  | - 标量/多腔室容积状态  |
| - 局部滑窗涟漪/尾迹    |  |   (约 0.25-0.5m 格距) |  | - 体积化喷流/幕布+粒子 |
| - 平面反射/SSR+PMREM  |  | - 整数水量 0-15 级    |  | - 流体种类/温度/化学   |
+-----------------------+  +-----------------------+  +-----------------------+
        |                            |                            |
        +----------------------------+----------------------------+
                                     v
+-------------------------------------------------------------------------+
|                  统一光学合成管线 (WebGL2 共享单套 Pass)                  |
|  - 共享不透明 DepthTexture + sceneColor 拷贝 (深度校验折射/Beer-Lambert)  |
|  - 共享主平面反射 / SSR / PMREM + 方向光 ShadowMap + 水底投影焦散         |
|  - 共享全屏水下后处理 (半水半空水线 / 体积雾 / God-rays / Snell 窗口)     |
|  - 共享全局/局部 Wetness 湿润掩码注入 Terrain 与 Voxel 材质               |
+-------------------------------------------------------------------------+
```

#### 三层之间的耦合与边界处理
- **层 1 <-> 层 2（泄洪与汇入）**：宏观河湖在被玩家筑坝/开闸/挖穿的区域生成**边界端口（Port/Boundary Cell）**。层 2 仅在存在玩家改造、活跃水源/泄洪、地下洞穴蓄水或倒水事件的**稀疏活跃区块（Sparse Active Water Patch）**按需实例化；静止且与基态一致后自动休眠（甚至折叠回轻量静态水面/连通图节点）。从视觉上，三层**共用同一套光学着色器核心与 `DepthTexture` 吸收参数**，并用边缘高度混合消除层 1 与层 2 的接缝。
- **层 3 <-> 层 2（容器溢出与舀水）**：当喷泉/水槽/水桶的标量液位超过 `rimY` 容积或被倾倒时，溢出的水量扣减层 3 储量并向层 2 对应落点体素注入等量水体（或仅触发浸湿+粒子若水量小于 1 格最小阈值）；反之，用水桶在层 1/层 2 取水时，层 1 视为大储库（按图节点微调），层 2 扣减对应整数水量。
- **层 1/2/3 与多层瀑布**：瀑布既可以由层 2 垂直下落体素直接生成（用于可动态改道的溪流/泄洪/洞穴水帘），也可以由层 1 `Watercourse` 落差或层 3 `WaterLayout` `cascade` 生成体积化多壳层（核心水体 + 外层白水鞘 + 软粒子水雾 + 落点涟漪源），并通过可破坏/阻挡射线检测支持遇障分流。
- **相变与化学**：
  - 冰面：层 1/2/3 均可按温度与时间推进结冰厚度；达到阈值时在 `SurfaceRegistry` 写入临时冰面 span。
  - 污染/染色/油污：层 3 直接改写腔室流体 ID 与浓度；层 2 在 3D 体素内平流扩散；层 1 在连通图节点 + 局部滑窗浓度贴图内传播（避免全海无限追踪）。

#### 与 `WaterLayout` v2 / 129 个资产文件的三种迁移关系对比

| 迁移策略 | 做法 | 优点 | 缺点与风险 |
|---|---|---|---|
| **C1. 降级为中立声明数据源（推荐评估项）** | 保留 129 个文件中的 `WaterLayout` v2 几何字段不动，将其重新定义为层 3 的“静态几何声明”；运行时编译为带容积/液位/流体属性的实体（`WaterLayout` 缺省字段由轻量旁路注册表或增量可选字段补齐），淘汰旧 `FixtureWaterMaterial` 渲染逻辑。 | 零规模返工 129 个资产文件；旧单测与门禁平滑过渡；立即解锁折射/深度吸收/液位变化/特殊流体。 | 长期需维护一份小规模语义映射（或逐步在 v3 扩展中合回）；`outlineXZ` 仅支持凸多边形（凹池需拆多 patch）。 |
| **C2. 兼容适配层（短期过渡）** | `KineticAndWaterDriver` 保留 `resolveFixtureWater`，把 `WaterLayout` v2 在加载时自动体素化进层 2 微网格，或同时保留旧/新两套材质开关。 | 局部可快速验证；回滚成本低。 | 维护双管线成本高（仓库目前已有 4 套，再叠加易恶化碎片化）；微尺度体素化（如 `0.02m`）开销大。 |
| **C3. 彻底替换（v3 重写）** | 废弃 `WaterLayout` v2，将 129 文件（及 146 遗留 `waterFeatures`）全部改写为体素腔室自动识别或新 v3 体积描述。 | 数据模型最纯净，无历史包袱。 | 改动面极大（牵涉 200+ 内容文件与云端资产工厂契约），与当前先收口底层核心引擎的节奏冲突。 |

#### 优势与结构性短板
- **优势**：
  - 同时满足 `ref_01`/`ref_02` 的**宏大平滑光学水面**与 *The Seed* 的**真 3D 蓄排/改道/洞穴/容器涌现**。
  - 共享单套 `DepthTexture` 光学合成管线，视觉风格统一，不会出现“远看写实、近看塑料”的割裂。
  - 内存与 CPU 随“**实际发生动态改道的区域**”按需付费，绝大多数未改动世界保持零 CA 开销。
  - 可分阶段增量交付（先统一光学与真水下 + 层 1/层 3 -> 再接层 2 稀疏 3D CA -> 再接全相变与化学），每阶段都有肉眼可见收益。
  - 最大化复用现有 1,007 处 `waterLayout` 与 `SurfaceRegistry` / `RegionDeltaPatch` / `VoxelChunkWorker`。
- **结构性短板**：
  - **架构复杂度最高**：需要维护三层之间的守恒交接（特别是层 1 连续水面与层 2 阶梯/插值体素的**视觉接缝消除**与**质量守恒边界条件**）。
  - **调试与边界测试面大**：玩家若正好站在层 1/层 2 交界处筑坝、潜水或结冰，易出现重复渲染、双层深度错乱或状态乒乓。
  - **跨系统设计纪律要求高**：需要 Astra 严格收口 `WaterField` 边界，并同步**退役/合并仓库现有的 4 套旧水体实现**，否则会演变为“第 5 套水体”。

---

### 3.4 方案 D：屏幕空间流体（SSF）或 GPU 粒子 FLIP/PBF 微尺度流体 + 宏观混合

#### 核心架构
- **粒子模拟**：将局部液体表示为数千至数万个拉格朗日粒子，使用 Position Based Fluids（PBF）或 FLIP/MPM-MLS 求解不可压缩性、粘性、表面张力与碰撞。
- **屏幕空间流体渲染（SSF）**：
  1. 将粒子以深度修正点精灵/球体光栅化，生成粒子深度图与累计厚度图（`thickness`，用于 Beer-Lambert 吸收）。
  2. 对粒子深度图执行多遍双边滤波（如 Narrow-Range Filter）平滑成连续液面，同时保持与固体景深的锐利边界。
  3. 从平滑深度图重建法线，结合不透明 `sceneColor`/`sceneDepth`、PMREM/SSR 与 Fresnel 合成折射/反射。
- **宏观混合**：SSF 无法覆盖整条河湖（粒子数会达千万级），必须叠加在方案 A 或方案 C 的宏观水体之上。

#### WebGL2 vs WebGPU 诚实评估
- **WebGL2（无 Compute Shader）的现实成本**：
  - 缺少原子操作、共享内存与 Compute Shader，空间哈希（Spatial Hash Grid）构建与邻域检索只能用**顶点纹理读取（VTF）+ Ping-Pong FBO + 多遍 Bitonic Sort 或 3D 纹理切片**实现，代码极其脆弱且在 Apple Metal/ANGLE/WebKitGTK 驱动上性能落差极大。
  - 在 Intel 集显/M1 档位 WebGL2 下，稳定运行超过 `8,000–16,000` 个 PBF 粒子 + 4–6 遍全/半分辨率双边滤波，单流体模拟与渲染往往就耗掉 **4–9 ms**，极易挤爆 `STANDARD` `11 ms` 预算；且 CPU 端无法低延迟读回粒子位置用于联机权威判定或 `SurfaceRegistry` 同步。
  - 视觉上，SSF 在稀疏飞沫、粒子团与固体细缝交界处易产生“液态水银/果冻”感、视角旋转时的深度滤波抖动，以及水下视角穿帮。
- **WebGPU 下的收益**：
  - 有了 Compute Shader、Workgroup Shared Memory 与 Subgroup/Atomic 操作，PBF/MLS-MPM 可提速约 **5–15 倍**（中端独显可流畅跑 `10 万–30 万` 粒子）。
  - 但受限于第 2.5 节所述的 Tauri 2（macOS 13.0 WKWebView + Linux WebKitGTK）现状，短期内不能将其作为核心玩法依赖。
- **合理定位**：**不建议作为全图基础水体架构**；仅适合作为远期（或 `HIGH` 档 + WebGPU 探测通过后）的**纯表现层微尺度增强**（例如近景倾倒药剂/酒液、水系法术巨浪与水球、近景炼金坩埚液体泼洒、瀑布飞沫局部融合）。

---

### 3.5 四套方案全景横向对比矩阵

> 评分采用相对 0–5 分制（`0/5` 缺失、`1/5` 弱 ~ `5/5` 强，纯客观工程权衡）。GPU 毫秒估算基于 `STANDARD`（1080p，Apple M1/Intel Iris Xe 至中端独显估算区间）与 `HIGH`（1440p，中端独显估算区间），对照 `RenderBudget.js` 总 GPU 预算 `11 ms` / `13 ms`；**所有数值均为原型前估算，须以实机 profile 为准**。

| 评估维度 | 现状基线 | 方案 A（光学连续 + 2.5D SWE） | 方案 B（3D 体素 CA + 光学着色） | 方案 C（混合多尺度 + `WaterField`） | 方案 D（SSF/粒子 + 宏观混合） |
|---|---|---|---|---|---|
| **1. 宏观画质（对标 `ref_02`）** | `1/5`（贴片感） | `5/5`（镜面平滑、大气融合最佳） | `3/5`（斜岸/远海仍显格状，依赖平滑） | `5/5`（宏观同 A，局部同光学） | `5/5`（宏观同 A/C，微尺度飞溅极佳） |
| **2. 微体素契合度（对标 `ref_01`）** | `2/5`（无接触暗化/倒影） | `4/5`（平滑水+锐利微体素反差佳） | `5/5`（与体素地形/洞穴天然同构） | `5/5`（兼顾平滑反差与体素地形咬合） | `3/5`（SSF 易泛“水银/果冻”感） |
| **3. 真水下世界** | `0/5`（缺失） | `5/5`（切面/雾/焦散/Snell/光柱完整） | `4/5`（O(1) 判定，但水下仰望顶面偏块状） | `5/5`（共享全屏水下管线，兼顾洞穴） | `4/5`（宏观同 A/C；粒子团内部难看） |
| **4. 交互物理（涟漪/浮力/游泳/推力）** | `1/5`（8 槽泡沫贴花） | `5/5`（涟漪反射、尾迹、波浪浮力最顺滑） | `3/5`（水流推力强，但细微涟漪仍需叠层） | `5/5`（连续涟漪 + 体素推力 + 多点浮力） | `4/5`（粒子冲击炫酷，但难回读 CPU 物理） |
| **5. 蓄排、筑坝与改道** | `0/5`（不支持） | `2/5`（仅靠 Pool-Weir 图近似，难自由挖渠） | `5/5`（原生 3D 质量守恒，任意地形生效） | `4/5`（稀疏活跃区原生，宏大河海图近似） | `2/5`（局部少量可，大尺度不可行） |
| **6. 多海拔与地下洞穴/浮空岛** | `1/5`（单 XZ 单水位） | `2/5`（需 2.5D 分层 patch 补救，接缝多） | `5/5`（原生任意多层重叠） | `4/5`（层 1 分域 + 层 2 原生 3D） | `3/5`（随底层宏观方案） |
| **7. 小水具/喷泉/容器** | `2/5`（几何贴合但无光学/物理） | `3/5`（需独立 `WaterLayout` 渲染） | `2/5`（0.25–0.5m 格距放不进小水嘴） | `5/5`（层 3 专用腔室 + 溢流联动层 2） | `4/5`（倾倒表现好，静态盆水反而抖动） |
| **8. 相变与化学涌现（冰/汽/染/湿）** | `1/5`（仅全局雨湿） | `3/5`（浸湿/结冰可做，3D 扩散受限） | `5/5`（原生体素态：冰块/熔岩固化/染色） | `4/5`（三层均可，需统一浓度/冰面规则） | `3/5`（多相粒子计算成本翻倍） |
| **9. Draw Call & GPU 估算** | DC: +5~15；`0.3–0.6 ms` | DC: +15~45（无反射）/ +60~140（半分辨率主平面反射）；`STD 1.8–3.2 ms` / `HIGH 2.5–4.5 ms` | DC: +20~80（随活跃含水区块）；`STD 2.0–3.8 ms` / `HIGH 3.0–5.5 ms` | DC: +25~90（含稀疏层 2 与层 3）；`STD 2.2–3.8 ms` / `HIGH 3.2–5.5 ms` | WebGL2 额外 `+4.0–9.0 ms`（极易超预算）；WebGPU 下额外 `+1.2–2.5 ms` |
| **10. CPU & 内存估算（活跃区）** | CPU `< 0.2 ms`；内存 `< 5 MiB` | CPU `0.4–1.0 ms`（Worker 粗网格+浮力）；VRAM `+18–45 MiB`（RT/反射/SWE） | CPU `1.0–2.8 ms`（稳态）/ 泄洪尖峰需限流；内存 `+10–60 MiB`（0.5m/0.25m 稀疏） | CPU `0.8–2.2 ms`（按活跃 patch 限流）；VRAM `+20–50 MiB` + RAM `+5–30 MiB` | WebGL2 CPU 调度开销高；VRAM `+40–100 MiB`（排序/滤波/粒子） |
| **11. 联机同步与存档复杂度** | `5/5`（几乎静态） | `4/5`（仅存图节点水位+事件；涟漪本地） | `3/5`（CA 确定，但大改道补丁与跨区 halo 重） | `3/5`（层 1 图增量 + 层 2 稀疏 RLE + 层 3 标量） | `2/5`（仅能纯客户端 VFX，不可权威同步） |
| **12. 实现周期与返工风险** | — | 中（约 3–5 周核心）；风险：后期补多层洞穴与改道成本高 | 中偏高（约 4–6 周）；风险：宏大河湖观感不达标、泄洪卡顿 | 高（约 5–8 周，可分阶段）；风险：层 1/2 接缝与状态同步复杂度 | 高且 WebGL2 兼容性极差（不适合作为必达基线） |

---

## 4. 配套交互原型（`water-lab.html`）验收维度建议

在向 Astra 发起正式生产架构定案前，建议配套的 `water-lab.html` 在**完全相同的测试舞台**（同一微体素河谷+多拱石桥+阶梯水池+悬崖瀑布+水下沉没遗迹/棋盘格台阶+同一 PMREM 天空与 `SurfaceFrame` 晴/昏/雨/雪预设）下，支持一键切换或分屏对照：**当前（基线） / 方案 A / 方案 B / 方案 C**（可选附注方案 D 仅作微尺度倒水示意）。

用户在试玩时建议重点检查以下 **10 个对比镜头与交互动作**：

| # | 对比镜头 / 交互动作 | 核心验收目的 | 重点观察指标（当前 vs A vs B vs C） | 典型失败信号（Red Flags） |
|---|---|---|---|---|
| 1 | **远景俯瞰（对标 `ref_02` 巨城河道）** | 检验宏大尺度反射、大气融合与格状感 | 桥拱/塔楼/天空倒影清晰度、远景河道融入雾气是否自然、掠射角是否仍保留镜面感而非发灰或过曝白带。 | 水平线出现僵硬白条；大河像一块无倒影的蓝布；B 在斜岸/远处出现明显锯齿阶梯或网格闪烁。 |
| 2 | **浅岸缓坡与踏脚石特写（对标 `ref_01`）** | 检验真深度吸收、折射与动态接触泡沫 | 从 `0m` 岸边到 `3m` 深坑的透明渐变是否顺滑；踏脚石四周是否自动包覆自然泡沫；露出水面的石块顶部是否被错误折射。 | 水岸交界呈一条生硬直线；石块周围零泡沫或被折射拖出重影（ghosting）；中心水深与实际底高不符。 |
| 3 | **桥下与阴影交界视角** | 检验实时阴影接收与岸壁湿润线 | 桥拱阴影是否连续落在水面与水底；水面之上 `0.2–0.6m` 的石墙是否出现动态暗化湿润带与低粗糙度反光。 | 阴影到水边突然消失；桥墩与水面交界发干像贴上去的；水位升降后湿润带停在原高度不动。 |
| 4 | **晴午浅水焦散与水下道具** | 检验焦散是否真实投影而非贴在水面 | 焦散光斑是否随水底台阶高低与沉箱轮廓变形；在桥影/阴雨下焦散是否自然减弱。 | 转动视角时焦散浮在水面上像一层网格贴花，与水底凹凸毫无关系。 |
| 5 | **镜头缓降：半水半空切面与潜入** | 检验真水下世界与无缝过渡 | 镜头压在水线一半时，画面是否稳定分成上下两域（空气 vs 水下）；是否看到柔和折射水线；潜入后是否有水下体积雾、丁达尔光束；仰望水面是否呈现 Snell 窗口与外圈全内反射。 | 跨水线瞬间整屏突兀闪蓝；水下还能清晰看到几百米外且无雾；仰望水面只看到一张扁平反向贴片。 |
| 6 | **涉水/投石/行船交互** | 检验动态涟漪、障碍反射与多点浮力 | 点击水面投石或拖动木箱/小船移动：波纹是否真实弯折倒影与折射（而非只画白圈）；波前碰壁是否反弹；木箱是否随波俯仰横摇并吃水正确。 | 超过 8 个涟漪后旧波突然消失；涟漪只有白色泡沫贴花而不扭曲倒影；木箱僵硬上下平移。 |
| 7 | **筑坝/挖缺口/开闸放水交互** | 检验 3D 容积质量守恒与蓄排改道 | 在上池缺口放置/移除挡板，或开启水闸：水体是否真实溢出漫流至下层、上游是否缓慢抬升、下游是否变浅干涸、水流是否自然分流绕柱。 | A 无挡水响应或水流穿墙；B/C 出现肉眼可见的“无限增水/凭空消失”或阶梯爬行过慢；C 在层 1/层 2 交界出现明显硬缝或闪烁。 |
| 8 | **多海拔重叠场景（高架渡槽+地下洞穴池）** | 检验同 XZ 多层水体共存能力 | 观察高架石槽下方流过的河道，以及洞穴下方独立暗河：上下两层水面、瀑布落点与水下雾是否互不串扰。 | 下层水面继承上层焦散/泡沫；在渡槽下方经过时误触发水下雾；单值高度场把下河“拉高”穿模。 |
| 9 | **高落差瀑布 360° 绕看与近景喷泉水具** | 检验立体厚度、水雾与小尺度水具精度 | 从正/侧/背面绕看瀑布：是否有厚度与分层白水、底部水雾是否深度软化无硬切线；切至喷泉/淬火油槽/染缸：检验液位调节、喷流连续性与不同流体材质（清泉/油/靛蓝/熔岩）。 | 侧面看瀑布薄如纸片；水雾 Sprite 切进石头露出硬矩形边；淬火油槽仍显示青蓝色。 |
| 10 | **气象/热力/性能压力切换** | 检验 *The Seed* 联动与 `RenderBudget` 达标 | 依次切换正午/黄昏/暴雨/暴雪（降温结冰）/热源（融冰+蒸汽），同步观察 HUD 帧时（`LOW`/`STANDARD`/`HIGH`）、Draw Call、内存与 `RenderTarget` 数量；再触发一次大面积开闸测尖峰帧时。 | 切换画质触发长时间卡顿/着色器重编译抖动；`STANDARD` 档单水体阶段超过 `4 ms`；零下不结冰或结冰后无差异。 |

---

## 5. 与现有 1,007 处 `waterLayout` / 129 文件的衔接评估

### 5.1 静态盘点（`3c67e11` 基线）

对 `src/content/` 全量扫描统计如下：

- **总体规模**：
  - `waterLayout` 共命中 **1,007 次**，分布于 **129 个文件**（占 `779` 行），其中：`mastercraftPart*.js` **59 个**、独立单资产文件 **69 个**、聚合接线 `src/content/packs/phase2Wire.js` **1 个**（另有 `src/` 非内容目录 `9` 文件、`18` 次命中；含 `tests/`、`docs/` 全仓共 `1,170` 次）。
  - 779 个命中行的语法分布：属性赋值（`waterLayout:`）`191` 行、属性读取（`.waterLayout`）`248` 行、简写/条件/参数 `182` 行、注释 `125` 行、变量声明 `33` 行。
  - **独立 v2 声明体**：共 **85 个** `version: 2` 布局块（独立文件 `39` 个 + `mastercraftPart*` 合并表 `46` 个），包含 **128 个** `outlineXZ` 池体（**113 个**唯一池 ID）与 **119 条** `landingXZ` 流道（其中显式 `kind` 后接 `source` 计 `jet: 11`、`pour: 40`、`cascade: 62`）。
  - **历史遗留并存**：`src/content/` 中仍有 **146 个**文件含 `waterFeatures`（`420` 次命中），其中 **68 个**文件已与 `waterLayout` 重叠（由 `KineticAndWaterDriver.js:22-26` 与 `phase2Wire.js:468` 在运行时优先忽略旧 `waterFeatures`），剩余 **78 个**文件仍仅含旧 `waterFeatures`（通过 `FixtureLayout.js:91-148` 的体素占用探针做运行时显示适配）。
- **池深尺度分布**（61 处可直接正则解析的连续 `bottomY/levelY/rimY` 样本）：最小值 `0.013 m`、P25 `0.128 m`、中位数 `0.265 m`、P75 `0.387 m`、最大值 `0.675 m`。绝大多数属于厘米至分米级**中小型建筑/家具/景观水具**（资产体素边长 `vs` 常见于 `0.008m–0.04m`）。
- **按 Pack 分布（Top 5）**：`packs/cultures`（32 文件 / 244 命中）、`packs/settlement_layouts`（18 / 123）、`packs/premises`（12 / 97）、`packs/buildings_rural`（12 / 89）、`packs/furnishings`（7 / 92），其余分散在 `biomes`、`buildings_civic`、`labyrinth_structures`、`maritime`、`flora`、`quests_factions`、`fauna`、`pets`、`subterranean` 及 `phase2Wire.js`。

### 5.2 字段级复用评估（`WaterLayout` v2 -> 新水体系统）

| `WaterLayout` v2 字段 | 是否可直接复用 | 在新系统中的作用 | 已知局限 / 缺失语义 |
|---|---|---|---|
| `pools[].id` | **直接复用** | 腔室稳定逻辑 ID（用于存档液位增量、联机 `RegionDeltaPatch`、`StatusEffects` 定位） | 需确保全局组合键唯一（`instanceId + poolId`） |
| `pools[].outlineXZ` | **直接复用** | 精确水平投影轮廓（经 `WaterLayout.js:23-35` 校验严格逆时针凸多边形）；可同时用于生成连续液面网格、精确计算表面积 `A`、或作为局部体素化包围掩码 | 仅限凸多边形；凹形/环形水池（含中央喷泉柱）无法在轮廓内镂空，需依赖 `DepthTexture` 深度测试与体素占用遮挡 |
| `pools[].bottomY` | **直接复用** | 真实池底高程，用于计算真实静态水深 `levelY - bottomY` 与容积 `V = A * (levelY - bottomY)`（当前 `FixtureWaterMaterial` 根本没用它） | 假设平底；台阶池需靠实际场景 `DepthTexture` 纠正光学深度 |
| `pools[].levelY` | **直接复用** | 初始默认平衡液面高程（作基态，不入存档） | 静态不可变；动态蓄排需由运行时状态层覆盖 `currentLevelY` |
| `pools[].rimY` | **直接复用** | 池沿溢流高程与最大容积上限 `V_max = A * (rimY - bottomY)` | 缺局部缺口位置（哪一侧先溢流）；可结合 `cascade.source` 或体素探针 `lipEdge` 推导 |
| `pools[].waveM` | **直接复用** | 最大允许波幅（防止穿出 `rimY` 或 `bottomY`） | 适合作为静水振幅上限约束 |
| `flows[].kind`（`jet`/`pour`/`cascade`） | **直接复用** | 流态分类与喷射拓扑 | 未涵盖“渗水/滴水/沸腾气泡/暗渠虹吸”等特殊流态 |
| `flows[].source` / `landingXZ` / `widthM` / `spanXZ` / `apexY` | **直接复用** | 出水口三维坐标、落点锚点、流宽、幕布朝向与抛物线顶点；新系统可直接据此驱动体积化水柱、粒子发射器与落点涟漪源 | `landingXZ` 假定落点液面固定在 `pool.levelY`；若下池水位动态下降，需按重力抛物线延长至 `currentLevelY` 或 `bottomY` |

### 5.3 关键发现：16 个非普通清水池体被统一渲染成青蓝色

按 `pools[].id` 关键词静态扫描，113 个唯一池 ID 中共有 **24 个**命中流体/水源相关关键词；扣除泉水/井/饮水槽等 8 个淡水池后，至少有 **16 个**明确指向非普通清水液体：

- **高温/熔岩（2 个）**：`magma_spillway_conduit_pool`（`src/content/packs/labyrinth_structures/deepwell_boss_arenas_and_relics/mastercraftPart2.js:1634`）、`magma_conduit_pool`
- **油类/淬火（6 个）**：`mineral_oil_quench_pool`（`src/content/packs/premises/artisan_workshops_and_machines/mastercraftPart1.js:3074`）、`basalt_quenching_oil_basin`、`dwarven_forge_quench_tub`、`forge_stone_quench_basin`、`quench_trough_basin`、`forge_quench_trough_pool`
- **染料（2 个）**：`dyeworks_north_indigo_vat`（`src/content/packs/buildings_civic/guild_and_frontier_halls/p3b_c6_guild_loom_indigo_dyeworks.js:102`）、`dyeworks_south_rinse_vat`
- **卤水/星辉（6 个）**：`saltflat_mirror_brine_pool`、`brine_raw_settling_chamber`、`brine_clarified_settling_chamber`、`brine_lift_stone_sump`、`elevated_brine_flume_trough`、`astral_starlight_reflecting_basin`

因为 `WaterLayout.js:12-15` 拒绝任何额外字段且 `FixtureLayout.js:87-90` 不传 `tint`，上述池体目前全部落入 `#429aab` 默认青蓝水色。无论最终选用方案 A/B/C，都建议通过**极低成本的旁路流体元数据表或向后兼容的可选字段**（而非重写全部 129 文件的几何）为其补齐流体种类、基础光学预设、初始温度与是否具持续进/排水源。

### 5.4 总体复用结论

- **几何锚点层（129 文件 `waterLayout`）**：约 **90–100%** 的池体/流道几何数据可直接复用，**无需重做或重新雕塑**；剩余工作主要是为 `78` 个仅含旧 `waterFeatures` 的文件决定是继续走 `FixtureLayout` 适配还是逐步补齐，以及把 **16+** 个非普通清水池体映射到对应流体预设。
- **渲染与驱动层**：旧 `FixtureWaterMaterial`、`WaterShaderFactory`、`WaterFlowAndCascadeUpgrade` 与 `VoxelMesherAndShaders` 四层实现**无需保留为 4 套独立着色彩管**，可在新统一光学管线验证通过后逐步收敛退役。
- **硬编码瀑布清理**：`MicroVoxelDioramaBuilder.js:12281-12503` 的固定坐标瀑布与水位补丁需在方案落地时迁移至统一 `WaterField` / `Watercourse` 声明，以免与新系统冲突。

---

## 6. 待用户与 Astra 裁决的开放设计张力

以下 10 条核心张力涉及视觉定调、玩法承诺、性能红线与跨模块架构边界；**本文不作单方面拍板**，建议在用户试玩 `water-lab.html` 后，连同实测帧时一并提交 Astra（`01a277a9`）定案。

| # | 设计张力 | 候选取向 | 关键权衡与受影响系统 | 裁决前置依据 |
|---|---|---|---|---|
| **T1** | **核心视觉风格：光学连续 vs 体素阶梯** | (1) 全图偏写实光学连续水面（贴近 `ref_02`）；(2) 偏风格化/阶梯体素水（强化体素统一感）；(3) 宏观连续 + 局部微体素/飞沫反差（贴近 `ref_01`）。 | 决定方案 A/C 与方案 B 的主次，直接影响是否需要平面反射/SSR、高对比度泡沫与远景河道建模方式。 | `water-lab.html` 镜头 #1、#2、#9 实测观感。 |
| **T2** | **蓄排与改道的开放边界** | (1) 全局任意地点可挖渠筑坝（接近纯沙盒）；(2) 仅限指定可改造区块/家园地块/水闸机关/洞穴谜题与容器；(3) 仅支持机关水闸与容器液位，不做自由地形改道。 | 决定是否必须引入方案 B/C 的 3D CA、联机防破坏/泄洪限流策略及存档体量上限；与地形是否允许玩家任意挖掘强耦合。 | 用户对 *The Seed* 玩法深度定位 + 地形可破坏性契约。 |
| **T3** | **主架构体系选型（A vs B vs C vs 分阶段 C）** | (1) 方案 A + 分层域 + Pool-Weir 图；(2) 方案 B（纯 3D 体素 CA）；(3) 方案 C 一步到位；(4) 先落“统一光学 + 真水下 + `WaterField` + 层 1/层 3”，再迭代接入层 2 稀疏 3D CA。 | 影响开发周期（3–8 周）、接缝复杂度与短期能否立刻扭转“像贴图”的观感问题。 | `water-lab.html` 对照 + Turn 22+ 排期优先级。 |
| **T4** | **反射策略与 `RenderBudget` 取舍** | (1) 仅 PMREM + 改进天空；(2) 屏幕空间 SSR + PMREM；(3) 单主水平面半分辨率平面反射 + SSR/PMREM；(4) 提高 `STANDARD`/`HIGH` 的 GPU 预算或允许水体占用更高份额。 | 平面反射对 `ref_02` 倒影效果最好，但会额外增加 `~50–120` Draw Call（逼近 `STANDARD` `220` 上限）；SSR 省 Draw Call 但在画面边缘/被遮挡处有缺失。 | 目标最低配置（M1 / Intel Xe / Steam Deck）的 60 FPS 实测。 |
| **T5** | **3D 体素水的格距与更新预算** | 若采纳方案 B 或 C：`0.25m`（对齐 `SurfaceRegistry`）vs `0.50m`（对齐现行 `MicroVoxelDioramaBuilder` 水面步长）vs `1.00m`。 | `0.25m` 比 `0.50m` 内存与体素数大 **8 倍**；更细格距提升小溪/台阶契合度，但显著增加 CA 与重网格压力。 | 实测泄洪场景下 `VoxelChunkWorker` 耗时与 `FrameUploadQueue` 带宽。 |
| **T6** | **水下世界的内容深度与镜头范围** | (1) 完整可潜航水下生态/战斗/遗迹探索；(2) 仅支持浅中水下潜、采掘与视觉奇观（不含水下复杂桌面战术立体战斗）。 | 完整水下探索要求 3D 寻路/AI、氧气/施法规则（语言/火焰/雷电）、水下光影与双域镜头碰撞全套配合，远不止水体渲染本身。 | `docs/architecture_research/06_` 与核心玩法文档对齐。 |
| **T7** | **联机同步粒度与确定性** | (1) 宿主仅同步水位/水闸/冰面/污染等玩法增量，涟漪与局部飞沫纯客户端；(2) 局部 3D CA 状态也由宿主权威同步；(3) 锁定整数 CA 步进实现双端确定性回放。 | 影响 `RegionDeltaPatch` 带宽（4 客户端 `100ms` 延迟、`2%` 丢包基准，`package.json:49`）、重连 `RegionCheckpoint` 体积与反作弊。 | Astra 对 `HostAuthoritativeSession` 与 `DormantRegion` 架构约束。 |
| **T8** | **现有 4 套旧水体与 `WaterLayout` v2 的去留** | (1) `WaterLayout` v2 降级为中立声明数据源（策略 C1），并立即废弃 4 套旧着色器；(2) 保留兼容开关（C2）逐步迁移；(3) 升级 v3 并批量改写 129 文件 + 78 遗留 `waterFeatures`（C3）。 | 影响内容侧返工量、云端资产工厂导出契约与仓库长期技术债（特别需处理 16+ 个非普通清水池体的语义补齐）。 | 现有 129 文件迁移成本与 `eng:contracts`/`eng:architecture` 门禁要求。 |
| **T9** | **浸湿/结冰/化学的系统深度与存档成本** | (1) 浸湿与结冰作为 `SurfaceRegistry` + `StatusEffects` 一等持久状态（存入存档/跨区同步）；(2) 仅结冰/水闸/水位持久，浸湿与蒸汽作为短时瞬态/环境衍生（离场衰减归零）。 | 持久精细湿润场会显著膨胀存档与重网格；瞬态模型则可能让“刚排干的池底重新读档变干”。 | `Save.d.ts` Steam Cloud 体量预算与 *The Seed* 因果回放要求。 |
| **T10** | **WebGL2 基线与远期 WebGPU 路线** | (1) 严格以 WebGL2 为唯一必达基线，放弃 SSF 粒子流体，暂不引入 TSL；(2) WebGL2 保底 + 将水体作为首个试点模块在 `Three.js` 升级后接入 `WebGPURenderer`/TSL；(3) 考虑在 Tauri 侧评估原生 `wgpu`（或提升 macOS 最低版本 / 明确 Linux 降级）。 | 受 `tauri.conf.json`（macOS 13.0 + Linux `appimage`/`deb`）与 Capacitor 移动端约束；若现在强绑 WebGPU 会失去大量目标平台。 | 发行平台清单与 Three.js 版本升级计划。 |

---

## 7. 关键源码索引（核查留痕）

- 设施水具契约与几何：`src/core/water/WaterLayout.js`（L12-79）、`FixtureLayout.js`（L86-149）、`WaterGeometry.js`（L95-144, 213-328）、`WaterBatch.js`（L95-177）、`LegacyWaterSurvey.js`（L174-210）
- 设施与开放水面着色器：`src/engine/shaders/FixtureWaterMaterial.js`（L159-193, 241-290, 322-365）、`src/engine/shaders/WaterShaderFactory.js`（L42-49, 68-79, 235-259, 335-443, 707-708, 751-760, 837-854, 905, 1007-1170）
- 混合流图与瀑布：`src/engine/hybrid/WaterFlowAndCascadeUpgrade.js`（L34-113, 328-407, 492-501, 665-806）
- 遗留四层与涟漪：`src/engine/VoxelMesherAndShaders.js`（L3030-3063, 5034-5103, 6105-6140, 7262）
- 驱动、材质与环境契约：`src/core/asset_runtime/KineticAndWaterDriver.js`（L15-28, 132-194）、`MaterialChannels.js`（L173-219）、`SurfaceFrame.js`（L34-44, 168-212）、`SurfaceSpec.js`（L103-120）、`PackAssetRuntime.js`（L169-174）、`src/world/EnvironmentSample.js`（L1-60）
- 渲染器、质量档位与展馆：`src/engine/SceneRenderer3D.js`（L5523-5528, 5558, 5905, 6034-6036, 6529, 7605-7685, 8016, 8086, 8973-9005, 9394-9396）、`src/engine/ShaderQuality.js`（L106-350）、`src/engine/RenderBudget.js`（L59-222）、`src/dev/materialLabApp.js`（L483-533, 685-779, 1153-1175, 1331-1400, 1998, 2383）、`src/main.js`（L1211-1212）
- 地形、河道、物理与 Worker：`src/world/wonders/Watercourse.js`（L55-83, 152-202）、`src/world/MicroVoxelDioramaBuilder.js`（L12281-12520）、`src/physics/SurfaceRegistry.js`（L19-62）、`src/physics/SurfaceTypes.js`（L7-25）、`src/workers/VoxelChunkWorker.js`（L1-41）、`src/workers/FrameUploadQueue.js`（L139）
- 契约与打包：`src/contracts/Spatial.d.ts`（L145）、`src/contracts/Multiplayer.d.ts`（L1-80）、`src/contracts/RegionDelta.d.ts`（L17-120）、`src/contracts/Save.d.ts`（L1-60）、`package.json`（L49, 52-63）、`src-tauri/tauri.conf.json`（L1-54）

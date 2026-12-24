# 21 唯一统一资产标准（精度、肌理、机制与防降质）

> **权威规范总索引**：[`specs/README.md`](../../specs/README.md) | **单一版本与统一命名规范**：[`specs/NAMING_AND_SINGLE_VERSION_SPEC.md`](../../specs/NAMING_AND_SINGLE_VERSION_SPEC.md)（机读契约 [`data/asset_standards/canonical_naming.v1.json`](../../data/asset_standards/canonical_naming.v1.json)，CI 门禁 `node scripts/engineering/check-single-version-naming.mjs`）。

> 2026-12-23 执行附录：[全品类通过与接入](../../specs/ASSET_PASS_AND_DROPIN_SPEC.md)（原文：[ALL_CATEGORY_ASSET_PASS_AND_INTEGRATION_STANDARDS.md](../architecture_research/ALL_CATEGORY_ASSET_PASS_AND_INTEGRATION_STANDARDS.md)）、[英雄素体与分骨穿衣](../../specs/HERO_WEARABLE_STANDARD.md)（原文：[HERO_WEARABLE_STANDARD.md](../architecture_research/HERO_WEARABLE_STANDARD.md)）。§4.4 为原制作档预算，正式入库同时取 AC 专项和[逐件机检](../../data/asset_standards/pass_and_dropin.v1.json)更严格上限。格数下限按细分类别读取，不能拿长武器的格数要求套用面饰。新试衣笼固定 1.79 m、0.010 m，旧 1.76 m 和静态单壳不自动转正。

> 视觉目标与制作验收见[白板执行附录](../architecture_research/VISUAL_TARGET_ASSET_STANDARDS.md)。标准成人同身高重校由宿主显式启用 `adult_78_80_v1`，其余按原登记标尺执行。附录不解冻品类，不授予生产 ID。

> 本文档为 *Chronicles of the Cinder Crown* 仓库级**唯一权威资产标准**，合并既有旧精度/风格/肌理/浮雕规范（Skill 00、01、02、04、06、08、15）与新机制/互动/连通/交付规范（Skill 09、11、16、17、18、19、20）。所有新建、返工、升格与验收均以本文档为统一准绳。

---

## 1. 唯一原则：禁止新旧分裂与推倒重写

1. **单一标准，不再区分“旧美型版”与“新机制版”**：精度/浮雕/肌理与连通/机构/原子交互必须同时成立，严禁以牺牲体素粒度、顶点密度或表面肌理为代价换取机制通过。
2. **严禁推倒重写（No Rewrite）**：对已有资产做缺陷修复、精度升格或机制补齐时，必须在既有版本上**原地增量调整**，保持主体造型、风格、文化辨识度与外包络尺寸稳定（三轴外包尺寸偏差 `<= 8%`），禁止删掉重画全新低模。
3. **严禁静默覆盖既有精雕主 ID**：严禁新建粗体素平色独立文件（如 `0.08–0.125 m`）去静默覆盖既有 `0.0625 m` 精雕 `laXX` / `mastercraftPart` 主 ID。

---

## 2. 单一黄金版本唯一制（双变体共存已退役）与原地增量策略

自 2026-12-24（`206522b1`）起，历史**双变体/多版本共存（`v1` / `v2` / `styleVariants` / `variantB` / `hasDualVariant`）已永久退役**（全库 696/696 双变体合并清零，`data/asset_standards/single_version_merge_traits_pending.json` 的 `mergeTraitsPending` 永久保持为空数组 `[]`）。每个资产概念在全库仅保留**唯一黄金版本（Single Gold Version Only）**：

| 规则维度 | 永久强制要求 | 门禁与规范真源 |
|---|---|---|
| **单一版本唯一制** | `0` 双变体、`0` `styleVariants` / `variantB` / `hasDualVariant`、`0` `legacy_welded_fallback`（仅允许 `race_steppe_nomad_human` 模块化换装展示豁免） | `node scripts/engineering/check-single-version-naming.mjs` + [`specs/NAMING_AND_SINGLE_VERSION_SPEC.md`](../../specs/NAMING_AND_SINGLE_VERSION_SPEC.md) |
| **新建资产命名** | 新建 `entry.id` 统一采用 `<cat>_<scope>_<concept_snake>`（16 类 `<cat>` 前缀）；严禁任何新建 ID/包/文件使用 `wave*_v2`、`p3b_`、`p4b_`、`p4s2_`、`p5b_`、`r18_`、`w7_`、`w24_`、`laXX_` 或 `_v2`/`_legacy`/`_variant`/`_alt` 后缀 | [`data/asset_standards/canonical_naming.v1.json`](../../data/asset_standards/canonical_naming.v1.json) + [`data/asset_standards/asset_id_aliases.v1.json`](../../data/asset_standards/asset_id_aliases.v1.json) |
| **既有资产原地增量升级** | 对既有精雕资产（`laXX`、`mastercraftPart*`、老生物与全品类目录）做缺陷修复、机制补齐或精度升格时，一律在**原唯一主版本原地增量调整**，完整保留原外壳、精度、浮雕、肌理与外包络尺寸（三轴偏差 `<= 8%`），严禁推倒重写或旁路分叉第二版本 | `scripts/engineering/check-asset-quality-regression.mjs` + [`specs/README.md`](../../specs/README.md) |

> **历史精雕肌理与遗留契约伴随模块说明**：部分既有 `laXX` 模块在 `0.0625 m` + `ArchitecturalRelief` 基础上使用文件内程序化 `(x, y, z)` 颜色回调（如 `weatheredGranite`）生成石材肌理；同时部分既有 `laXX` 建筑仍在运行时通过 `phase2Wire.js` 读取历史伴随模块（`r18_*`/`p3b_*`/`p4b_*`/`p4s2_*`/`p5b_*`）中的 `roomKit`、`atomicSpec`、`furnishingMeta`、`interactionSockets`、`kineticParts`、`fluidContainers` 及室内切面构建器（`ctx.layout`），待 Phase 3 将上述纯数据契约迁回主模块后再统一清理伴随文件。**所有新建或重制建筑**必须显式导入并使用 `ArchitecturalRelief` 与 `VoxelV3SurfaceCraft.paint(...)`，且不得再产生分离的双版本文件。

---

## 3. 真实共享内核 API 与 `paint()` 12 预设

所有 Track C 素材包必须从相对路径引入以下纯 JS 内核，严禁引入 `src/world/**`、`src/app/**` 或创建光滑 Three.js 基础几何；**自 2026-12-17 23:53 锁定 `Godot 4.7 + Rust (gdext)` 路线（`方案 C+`）起，所有新建/返工资产模块严禁新增 `three` 导入**（位姿统一用纯 `{ x, y, z }` / `{ x, y, z, w }`），材质需尽量绑定**语义材质 ID**（支撑跨引擎物理/化学属性，而非仅写裸颜色），`socket`/`atomicSpec`/`kineticParts` 一律为纯数据侧车以便 `scripts/export/` 导出 `.cvox` + `.glb` + `.meta.json`。

### 3.1 `src/core/ArchitecturalRelief.js`
- `wallFrame(grid, face, plane)`：`face` 为 `'front' | 'rear' | 'left' | 'right'`，`plane` 为整数格坐标；返回局部 `(u0, v0, d0, u1, v1, d1, color, key)` 盖印函数（`+d` 朝室外，越界抛出 `RangeError`）。
- `archRing(stamp, { center, spring, radius, thickness, depth, stone, joint, key })`：生成底部敞开的放射状拱券（`radius >= 5`、`thickness >= 2`、`depth >= 2`），自带拱顶石（`offset = 4`）与灰缝凹进。先切穿原墙再叠砌拱环。
- `steppedPier(stamp, { center, base, spring, half, stone, trim })`：生成带阶梯柱础、柱身、腰线与柱头的附壁扶壁/立柱（`half >= 2`、`spring - base >= 14`）。

### 3.2 `src/core/VoxelV3SurfaceCraft.js`
导出符号：`MASTER`（`'v3_mastercraft'`）、`grid`、`paint`、`strand`、`drape`、`lathe`、`relief`、`windowBay`、`lockRoof`、`finish`、`upgrade`；以及 `MegaFacadeCraftV2` 超大建筑立面辅助族：`MEGA_FACADE_STANDARD_LIMITS`、`dressedBlockColor`、`verticalWeatheringMod`、`bandedCourseColor`、`recessedReliefColor`、`FACADE_GRAMMAR_PRESETS`、`createMegaFacadePainter`（详见本标准 §10）。

`paint(kind, base, opts)` 内部通过 `shadeColorHex(base, ...)` 生成 17 级量化调色板，沿材质真实纹理方向量化特征（**严禁逐体素独立 RGB 随机噪点**）；支持柯里化 `paint(kind, base, opts)` 与直接采样 `paint(kind, base, x, y, z, opts)`，并支持 `opts.plane` / `opts.axis`（`'xy' | 'zy' | 'xz'`）与默认正交 3D 砌块投影，彻底消除旧版 `u = x + z` 在水平屋顶/女儿墙/步道顶面产生 45 度斜向斑马条纹的缺陷。全部 **12 个真实预设**如下（传入未知名称会在采样调用时抛出 `Error`）：

| # | 预设名 | 适用材质与纹理特征 |
|---:|---|---|
| 1 | `ashlar` | 规则砌石：5 格高皮层、14 格错缝与凹暗灰缝 |
| 2 | `plaster` | 灰泥抹面：宽幅波纹色带，底部（`y < 18`）自然受潮压暗 |
| 3 | `timber` | 木梁/木板：沿 X/Z 拉伸木纹与周期性木节 |
| 4 | `endgrain` | 木材横切面：同心年轮纹理 |
| 5 | `tile` | 屋瓦：5 格行距、9 格列距错缝与行缘压暗 |
| 6 | `thatch` | 茅草屋顶：5 格行距、5 格窄束错缝与行缘压暗 |
| 7 | `metal` | 锻铁/铜/钢：细密纹理与斜向拉丝高光带 |
| 8 | `silk` | 织物/旗帜/挂毯：竖向褶皱波纹与水平纬线 |
| 9 | `fur` | 毛皮：斜向毛簇条带 |
| 10 | `feather` | 羽毛：斜向羽片条带 |
| 11 | `scale` | 鳞片：斜向条带叠加 5 格周期波浪鳞缝压暗 |
| 12 | `glaze` | 釉面/熟食光泽：高频细斑与周期性高光带 |

### 3.3 `src/core/VoxelCraftKernel.js`
- `VoxelCraftGrid(dimX, dimY, dimZ, options)`：单网格各轴钳制在 `2..256` 格；`voxelSizeMeters` 钳制在 `0.005..0.25 m`（默认 `0.04`）；默认材质键 `['matte_voxel']`。
- `buildCraftAssetHandle(assetId, grid, options)`：按 `lodLevel`（`0 -> lodStep 1`、`1 -> 2`、`2 -> 4`）调用 `grid.meshWithBakedAO(...)` 生成烘焙顶点 AO 贪心网格句柄。
- 颜色与材质辅助：`packColorHex`、`lerpColorHex`、`shadeColorHex`、`computeCornerAOIndex`、`translucentMask`。

---

## 4. 按品类精度与预算基准

以下同时保留 `src/core/VoxelV3Standards.js`（Tier A 画廊准入）与 Skill 00（Tier B 生产档）的真实数值，并以本节红线作为入库防降质依据。

### 4.1 建筑（`building` / `buildings_and_architecture`）
- **体素步长**：普通单体建筑严格要求 `voxelSizeMeters === 0.0625`（`1 / 16` m，比较容差 `1e-6`）。
  - 单网格上限为 256 格/轴（`256 * 0.0625 = 16.0 m`）；跨度超过 `16 m` 的新建大型建筑按 Skill 08/15 分跨拼装，**不得放大格距**。
  - `VoxelV3Standards.js` 中 `category === 'complex'` 的格距上限为 `0.08 m`（历史少部分巨型地标/复合体 `laXX` 使用 `5 / 64 = 0.078125 m` 或 `0.075–0.08 m`）。
- **LOD0 顶点预算**：
  - 警戒上限：`<= 335,000`
  - **Tier B 历史 WebGL 硬红线：`<= 340,000`**（`major_landmark` / `medium_building` 目标 `260,000` / 警戒 `310,000` / 阻断 `340,000`；`small_building` 目标 `190,000` / 警戒 `235,000` / 阻断 `275,000`；Tier A 单件画廊上限 `400,000`）。*(注：该上限源于旧 Three.js/WebGL 浏览器每体素顶点色切分贪心网格的显存/帧率限制；切入 Godot 4.7 桌面端并启用“纯几何贪心 + `FILTER_NEAREST` 面色图集”导出后，将不再为了压顶点数而迫使资产牺牲逐体素采样精度。)*
  - 精雕下限：常规建筑 `>= 95,000`；小体量建筑 `>= 35,000`
  - 相对旧版不得暴跌：`< oldVerts * 0.85` 直接报错拦截
- **逐体素采样与粗块肌理比例（2026-12-18 00:40 用户软性偏好）**：默认保持 **逐体素（1 格 = `0.0625 m`）`paint()` 精细采样**。允许将 `coarsePaint` / `blockPaint` / `qPaint`（2–4 格合并采样）作为一种风格化表现使用，但**不得普遍采用**，全库建筑中占比建议控制在 **约 25% 以下**（软性参考，非硬性报错门禁）。
- **绘制批次**：LOD0 / LOD1 静态均 `<= 6` 批（`VoxelV3Standards.js`）。
- **浮雕与肌理**：必须导入并调用 `ArchitecturalRelief`（`wallFrame` / `archRing` / `steppedPier` 至少其一）与 `VoxelV3SurfaceCraft.paint(...)`；**禁止大面积单一死纯色 `g.box()`**。
- **颜色丰富度**：烘焙后唯一顶点色 `>= 2,000`（相对旧版 `< oldUniqueColors * 0.70` 报错拦截；`VoxelV3Standards.js` 表面可见基色下限 `>= 24`）。
- **基础空间尺度（Skill 01，1.75 m 人像参照）**：最小占用格数 `120 x 90 x 96`；住宅净宽深 `>= 7.5 x 6 m`，大厅/商铺/旅店 `>= 10 x 8 m`；每层净高 `>= 2.6 m`；门洞净宽深 `>= 1.25 x 2.25 m`。

### 4.2 超大建筑群试点模块（`complex_prototypes`，Skill 19）
- **三档原生分辨率**：LOD0 `0.10 m`、LOD1 `0.20 m`、LOD2 `0.25 m`，必须按模块 `sizeM` 精确整除（`8 x 4 x 8 m` -> `80x40x80` / `40x20x40` / `32x16x32`；`8 x 4 x 4 m` -> `80x40x40` / `40x20x20` / `32x16x16`）。
- **内核与胶囊红线**：保持 `VoxelCraftGrid` `0.25 m` 构造上限与 `KinematicCapsule` `maxStepUp = 0.30 m`（半径 `0.30 m`、净高 `1.75 m`）；禁止事后覆写 `g.voxelSizeMeters` 或用 `0.4 m` 作为可走碰撞。
- **单次网格回调与通道**：每档在最终雕刻完成、构网之前精确调用一次 `options.inspectGrid(g, 'root')`；保持单一 `BatchPlan` 材质通道且三档一致；通过 `npm run eng:complex -- --prototypes --build --plan <ID> --module <ID>` 验证。

### 4.3 生物 / 野怪 / 宠物（`creature` / `fauna` / `pet`，Skill 04 / 11 / 17）
- **尺度与体素**：以 `1.80 m` 参照定标；常规参考体素粒度 `0.012–0.032 m`（`VoxelV3Standards.js` 上限 `0.025 m`，`colossal_megafauna` 上限 `0.036 m`）；LOD0 顶点 Tier A 上限 `360,000` / Tier B 阻断 `300,000`，绘制 `<= 36` 批。
- **标准骨骼与运动原型**：使用 `pelvis`、`torso`、`neck_0`、`head`、`jaw`、`ear_L` / `ear_R`、`leg_FL_upper` / `lower`、`tail_0..N` 等标准骨名；支持 8 类 `motionProfile.archetype`（`biped`、`quadruped`、`avian_winged`、`serpentine`、`crustacean_arachnid`、`aquatic`、`floating_ethereal`、`colossal_boss`）。
  - Turn 22 独立骨架：`serpentine` 须含 `root` 起 `>= 7` 骨、连续轴链与实动末端（`rooted: true` / `fixedRoot` 永久锁位移）；`floating_ethereal` 须含 `>= 3` 骨（`root`、浮核与 `>= 1` 独立从属活动节点）；两者第五槽均为字面键 `special`。旧 `serpentine_aquatic`（映射 `aquatic`）与 `slime_elemental`（映射 `pulse`）保留不改。
- **实时挂点与附肢链**：`SocketBindings.readSocketBindings(handle, root)` 仅接受 `Map` 或普通字典到同树非根非底座 `Object3D` 的映射（严禁数组赋值，避免 `invalid_live_sockets`）；附肢集合经 `AppendageChains.resolveAppendages(binding)` 共用校验（实体骨、覆盖相等、无环、无重骨、无缺父、单链左右独立）。
- **关节限位与口腔**：关节限位统一写入 `rig(..., { limits })`（旧 `jointLimits` 仅带诊断兼容，冲突取更紧交集）；`OralSculpt` 的 `upper` / `lower` 必须作为回调传给 `draw.loft`，禁止反向调用。
- **动作词典与族群矩阵**：`CreatureActions` 提供 31 个基础调用键（含 5 个兼容入口）；`ActivityMatrix` 覆盖 **49 族**（旧 30 族 + 扩展 19 族）、970 条记录、127 种活动，覆盖旧 30 族全部 **86 个 `animationMap` 活动键**。

### 4.4 武器 / 道具 / 家具 / 餐具 / 遗物与 Tier A 速查表
保持原超高精度，严禁降粗与平色死块（参考武器 `1/64–1/160 m` 即 `0.00625–0.015625 m`，小道具 `0.01–0.025 m`；下表为 `VoxelV3Standards.js` 精确准入线）：

| `VoxelV3Standards` 类别 | 米/格上限 | XxYxZ 下限 | 可见基色下限 | LOD0 顶点上限 | 绘制上限 |
|---|---:|---|---:|---:|---:|
| `buildings_and_architecture` | `0.0625`（`complex` `0.08`） | `120x90x96` | 24 | `400,000`（Tier B `340,000`） | 6 |
| `small_props_culinary_relics` | `0.008` | `24x12x20` | 16 | `80,000` | 3 |
| `furnishings_and_interiors` | `0.020` | `32x28x32` | 18 | `250,000`（Tier B `210,000`） | 4 |
| `creatures_fauna_and_pets` | `0.025`（`colossal_megafauna` `0.036`） | `16x22x20` | 12 | `360,000`（Tier B `300,000`） | 36 |
| `flora_and_landforms` | `0.050` | `24x22x20` | 12 | `400,000`（Tier B `360,000`） | 4 |
| `weapons_tools_and_wardrobe` | `0.010` | `16x48x8` | 12 | `90,000` | 4 |
| `vehicles_ships_and_mechanisms` | `0.040` | `42x36x64` | 18 | `180,000` | 10 |

---

## 5. 统一机制、接口与交付规范

### 5.1 建筑连通与可动机构
- **跨层楼梯连通**：`levels_disconnected === 0`。踏步宽 `>= 0.9 m`、起级 `<= 0.21 m`、踏深 `>= 0.24 m`、至少 12 级、逐级净空 `>= 2.0 m`；楼上开孔与楼梯对齐；两层实铺面积达到内缘 `>= 76%`；所有可用门洞先实切完整墙厚，禁止玻璃挡道（`glass_in_passage`）。
- **可动机构（`kineticParts`，Skill 09）**：必须对应真实可分离命名子节点与体素缓冲。连续旋转用 `mode: 'rotate'` 且省略 `amplitude`（用 `speed` 弧度/秒）；限幅往复统一用 `mode: 'oscillate'`；风驱/齿轮/时钟/执行器分别用 `wind` / `gear` / `clock`（`periodHours: 1 | 12`） / `actuator`。禁止新件继续写已废弃的有界 `rotate` + `amplitude < PI` 或 `periodSec`。
- **原子交互端口（`atomicSpec`，Skill 16）**：在描述符/模块顶层静态提供纯数据 `hostSpec(...)` / `itemSpec(...)`（`readAtomicSpec()` 无需调用 `build()` 即可读取）；每个宿主端口引用 `furnishingMeta.interactionSockets` 中带 `approachLocal`、`contactLocal`、`exitLocal` 的接触点。

### 5.2 标准表面与局部水景声明（Skill 09）
- **`glassPanes` / `clothParts`**：统一使用 `rotation: [rx, ry, rz]`（XYZ 弧度）与数值 `tint: 0xRRGGBB`；布料固定边使用 `pin: 'top' | 'left'`（按最大偏移 `1.28 * amplitude` 留墙距）；玻璃 `opacity` 取 `0..1`（与窗框错开 `>= 0.01 m`，窗后不得留实墙）。**禁止新件使用旧字段 `rotationY`、`rotY`、`color`、`pinnedEdge`**。
- **`waterLayout` / 严禁预设静态水体（2026-12-17 23:31 用户强制规范，P0 重点）**：
  - 喷泉、水池、水槽、洗手台、水井、水桶、木桶、浴池、沟渠、水车槽等**所有含水建筑与道具，严禁提前烘焙静态假水体素或预设永久写死的蓝色水片**；一律只雕刻**空置、底壁闭合的容器壳**并声明流体容器容积/溢流口/进出水口与可交互取水/注水端口（历史 `waterLayout: { version: 2, pools, flows }` 仅作为过渡兼容层，不再把预设 `levelY` 水片当成最终水体方案；水体由运行时真实物理引擎通过降雨、引流、提桶接水/倒水、水魔法等动态填充与排空）。
  - 涉及**水动力**的构件（如水车、水磨、闸门、水锤等）必须保留真实可分离的旋转轴/叶片/阀板刚体几何（`kineticParts` / 后续刚体铰链），以便由真实水流速度与冲量驱动转矩，而非假装匀速空转。
- **Delay 5 类与生物放行闸门**：在 `material-lab.html` 与 `water-lab.html` 材质/水体标准正式定版前，暂缓向云端派发 `flora`、`weather_curtain`、`biome_wonder`、`garment`、`vessel` 及含大水景/大布料的建筑道具；生物批量派发以 Turn 21/22 动作词典与族群矩阵为准。

### 5.3 懒加载、纯净度与字符卫生
- **零顶层构建**：模块顶层严禁同步调用 `build()`、`buildVisual()`、`meshWithBakedAO()`、`new VoxelCraftGrid()` 或 `grid()`；导入 pack 时仅登记纯数据与构建器引用。
- **字符与文案卫生**：所有代码、注释与 JSON 字符串严禁出现带空格中点（`U+00B7` 前后带空格）与任何 Unicode emoji，严禁外部 IP 禁用词，严禁在玩家可见文案中泄露版本号、SHA 或内部前缀。

### 5.4 云端交付闭环（视觉复审下沉云端）
1. 仅使用 **`Gemini / Neon`** 模型（严禁 `Hydrogen` 接单），按 prompt 内逐条列出的精确 `entry.id` 一次性全队列分波自推进，每波断言 `set(manifest_ids) == set(assigned_wave_ids)`。
2. 全队列完成后、打包前，云端会话必须先用短脚本离线渲染本轮全部产出的多角度预览 PNG，并单独发起 subagent / 识图逐张检查（叠加语法、门禁、导出契约与反漂移）。
3. 发现问题**严禁向用户提问“是否要修复”**，直接原地修复、重新出图并再次识图复验通过。
4. 将“交付前离线出图 + 识图审查 + 原地修复复验后打包”永久写入该云端会话的本地 memory。
5. 整个回合结束前将全部已完成波次合并打成 **1 个整合 ZIP**（仅展示 1 张下载卡片），附完整清单、文件数、字节数与 SHA-256。
6. 本地全面停用 `Hydrogen` 且不再执行大规模 Playwright 截图复审，仅执行确定性统一标准门禁、接线与必要的 `Gemini Helium` 离线多角度抽检直修；完整 QA 视觉验收按 [Skill 23](23_VISUAL_QA_AND_INSPECTION_METHODOLOGY.md) 经 Google Drive 白板交独立 `Session QA` 签收。

---

## 6. 防降质入库门禁与展馆准入规则

### 6.1 确定性门禁脚本：`scripts/engineering/check-asset-quality-regression.mjs`
纯只读、零副作用、零 `eval`，支持静态快扫与可选实建对比：

```sh
# 1. 默认静态快扫（<1s）src/content/packs 下的 p3b/p4s2/p5b/p4b/laXX 建筑汇总
node scripts/engineering/check-asset-quality-regression.mjs

# 2. 单文件静态检查（失败即退出 1；加 --strict 同时把警告升为失败）
node scripts/engineering/check-asset-quality-regression.mjs --file path/to/module.js --strict

# 3. 实建对比（LOD0）对照基线 git ref 或 JSON 快照（勿对全库 2,735 件批量运行 --probe）
node scripts/engineering/check-asset-quality-regression.mjs --file path/to/module.js --probe --baseline-ref HEAD
node scripts/engineering/check-asset-quality-regression.mjs --file path/to/module.js --probe --baseline-json baseline.json

# 4. 内置合成夹具自检
node scripts/engineering/check-asset-quality-regression.mjs --self-check
```

门禁核心拦截项：

| 阶段 | 检查项 | 错误码 | 级别 |
|---|---|---|---|
| 静态 | 建筑体素变粗（`> 0.0625 + 1e-6`，`complex` `> 0.08 + 1e-6`） | `voxel_too_coarse` | `error` |
| 静态 | 建筑缺少 `ArchitecturalRelief` 导入或调用 | `missing_architectural_relief` | `error` |
| 静态 | 建筑缺少 `paint(` 导入或调用 | `missing_paint` | `error` |
| 静态 | 模块顶层同步调用 `build()` / `buildVisual()` / `meshWithBakedAO()` / `new VoxelCraftGrid()` | `top_level_eager_build` | `error` |
| 静态 | 带空格中点 / Unicode emoji | `spaced_middle_dot` / `emoji_character` | `error` |
| 静态 | 新模块与既有精雕 `laXX` 主 ID 冲突（静默覆盖） | `silent_mastercraft_override` | `error` |
| 静态 | 建筑存在大面积纯色 `g.box(..., 0x... / PAL.xxx)` | `large_flat_color_box` | `warning` |
| 静态 | 旧表面字段（`rotationY` / `rotY` / `pinnedEdge`） | `legacy_surface_key` | `warning` |
| `--probe` | 实建 `voxelSizeMeters` 超过 `0.0625 + 1e-6` 或相对基线变粗 | `voxel_too_coarse` / `voxel_coarsened` | `error` |
| `--probe` | LOD0 顶点超过 `340,000` 硬顶 / `335,000` 警戒 | `vertices_over_hard_cap` / `vertices_over_warn_cap` | `error` / `warning` |
| `--probe` | LOD0 顶点相对基线跌破 `85%`（`< oldVerts * 0.85`） | `vertices_regression` | `error` |
| `--probe` | 建筑 LOD0 顶点低于下限（常规 `95,000` / 小体量 `35,000`） | `vertices_below_floor` | `warning` |
| `--probe` | 唯一顶点色相对基线跌破 `70%`（`< oldUniqueColors * 0.70`） | `colors_regression` | `error` |
| `--probe` | 建筑唯一顶点色低于 `2,000` | `colors_below_floor` | `warning` |
| `--probe` | 既有具名导出、`kineticParts` 节点、`interactionSockets` ID、`atomicSpec` 端口 ID 丢失 | `missing_named_export` / `missing_kinetic_node` / `missing_interaction_socket` / `missing_atomic_port` | `error` |
| `--probe` | 任一轴外包尺寸相对基线偏差 `> 8%`（防偷偷重写） | `bounds_drift_rewrite` | `error` |

### 6.2 展馆 `asset-viewer.html` 准入与过滤规则
- **构建期静态标记（向后兼容）**：`scripts/build/showcase-index.mjs` 复用 `collectPackQualityIndex()`，在不改动 `PREVIEW_CAPABILITY_SCHEMA_VERSION`（`3`）、`CAPABILITY_FLAGS` 与 `visibility` 字段的前提下，通过可选顶层字段 `nonStandard` 列出当前未达标的条目索引：
  - 由 `p3b_*` / `p4s2_*` / `p5b_*` / `p4b_*` 覆写且不同时满足 `voxelSizeMeters <= 0.065 && hasArchitecturalRelief && hasPaint` 的条目；
  - 由 `r18_*` 等其他覆写且 `voxelSizeMeters > 0.065`（`complex` `> 0.08`）的普通非巨构建筑条目。
- **默认隐藏、不删数据**：`asset-viewer.html` 默认仅展示符合最新统一标准的素材；未达标条目自动隐藏（与“已替代静态占位”分开计数，不重复扣减）。一旦云端将某栋建筑原地升格回 `0.0625 m` + `ArchitecturalRelief` + `paint()` 并合入，重新构建索引后该条目会自动恢复显示。
- **设置 / 高级开关**：在 `设置 / 高级` 面板提供复选框 **「显示待升级/早期素材」**（默认关闭），并附带简洁中文计数（如「已隐藏 N 件待升级素材」）。勾选后可随时查看与对比全部条目；直链 `?asset=<id>` 访问隐藏条目时仍可渲染，并弹出顶部说明横幅提供一键显示入口。
- **界面文案红线**：展馆 UI 不出现版本号、SHA 或内部英文前缀。

---

## 7. 机读统一标准注册表、生产冻结门禁与 CI 闭环（WP-AC00..WP-AC31）

1. **单一机读真源（`data/asset_standards/`）**：
   - 全库 28 个资产类别、47 项具体标准、11 份品类规则文件（`buildings`、`props`、`furnishings`、`creatures`、`flora`、`weapons`、`vehicles`、`surfaces`、`humanoids`、`garments`、`components`）与 42 个已验证运行时消费者统一登记在 [`data/asset_standards/registry.v1.json`](../../data/asset_standards/registry.v1.json) 与 [`data/asset_standards/common.v1.json`](../../data/asset_standards/common.v1.json)。
   - 人形精雕、Rev C3 面型、Option B 眼部与独立 12 预设表情规范详见 [Skill 22](22_HUMANOID_CRAFT_AND_EXPRESSION_STANDARD.md)；7 大支柱多角度审图规范详见 [Skill 23](23_VISUAL_QA_AND_INSPECTION_METHODOLOGY.md)。
2. **生产冻结门禁（Production Freeze Gate）**：
   - 任何尚未注册的新资产类别进入批量生产队列前，必须先完成三项前置准入并经 `node scripts/engineering/check-asset-standard.mjs --check-freeze <category>` 校验通过：① 在 `data/asset_standards/` 注册品类规则文件与 `registry.v1.json` 条目；② 提供正例与反例自动化测试夹具；③ 绑定至少一个真实存在于仓库的运行时消费者入口（JS / Godot / Rust）。
   - 严禁以 `misc`、`other`、`unknown`、`generic`、`default` 等兜底类别绕过门禁。
3. **统一门禁新增硬拦截项（WP-AC31）**：
   - `zero_indexed_mat_id`：拦截源码与活体 `VoxelCraftGrid.cells` 中 0-indexed 材质 ID（`0` 保留为空气，实心体素必须使用 1-based 语义 `matId >= 1`）。
   - `forbidden_three_import`：拦截新建/改造资产包引入 `three`（保持 `方案 C+` 跨引擎中立）。
   - `duplicate_eyes` / `forbidden_smooth_eye_primitive`：拦截 `eyeSockets[]` 重复眼、混用旧眼球网格或 `SphereGeometry` 平滑眼。
   - `FREEZE.UNREGISTERED_CATEGORY` / `FREEZE.FORBIDDEN_FALLBACK_CATEGORY`：拦截未注册新品类或兜底桶。
4. **统一 CI 与零 AI 发布流水线**：
   - 变更影响面规划：[`scripts/engineering/plan-asset-checks.mjs`](../../scripts/engineering/plan-asset-checks.mjs)（`--base <sha>` / `--file <path>`）按变更文件类型精确选择 `creature`、`garment`、`humanoid`、`vessel`、`building`、`motion`、`standards` 对应门禁。
   - 统一入口与 CI：[`scripts/engineering/check-asset-standard.mjs`](../../scripts/engineering/check-asset-standard.mjs)（`--self-check` / `--domain <name>` / `--scope changed`）与 [`.github/workflows/asset-standard.yml`](../../.github/workflows/asset-standard.yml)。
   - 零 AI 资产合入与展馆同步：`npm run asset:land-publish`（[`scripts/engineering/land-staged-assets.mjs`](../../scripts/engineering/land-staged-assets.mjs)）+ `npm run showcase:sync`（[`scripts/showcase/sync-and-deploy-pages.mjs`](../../scripts/showcase/sync-and-deploy-pages.mjs)）+ carry-forward `gh-pages`。

---

## 8. 人形角色精雕与独立表情规范索引

人形角色、同伴、玩家替身与具名/群演 NPC 的 Rev C3 面型、`Option B` 凹陷眼眶微体素眼球（零重复眼与 `SphereGeometry` 回退）、独立 12 预设表情及可穿戴装备骨架绑定，统一执行 [Skill 22（人形精雕与独立表情规范）](22_HUMANOID_CRAFT_AND_EXPRESSION_STANDARD.md) 与 [Skill 12（可穿戴装备与玩家骨架）](12_WEARABLE_EQUIPMENT_AND_AVATAR_RIG.md)。

---

## 9. 多角度离线审图与七大支柱视觉 QA 索引

所有本地 Subagent 与云端 Gemini Web 会话（`Session 2 / 4 / 5 / QA`）交付前必须离线渲染多角度拼图（`scripts/engineering/render-voxel-contact-sheet.mjs`）并逐柱自检、原地修复后再打包签收，完整流程执行 [Skill 23（七大支柱多角度视觉质检方法论）](23_VISUAL_QA_AND_INSPECTION_METHODOLOGY.md)。

---

## 10. `MegaFacadeCraftV2` 超大建筑多尺度工艺与多元立面规范

> **适用范围**：所有 `16 m–288 m` 跨度的主城地标、城墙套件、海门灯塔、引水高架桥、巨型圣殿/议院/图书馆/藏书阁/大剧场/大商行交易所与高耸要塞（包括既有 `MC-13` / `L01–L20` 原地升格及 `Wave-24+` 新建超大建筑）。本节将 `MC-13` 三方案原型验证与用户拍板结论固化为仓库级强制工艺规范。

### 10.1 核心硬红线（块级贪心网格纪律与跨引擎约束）

所有遵循 `MegaFacadeCraftV2` 的超大建筑与模块化主件必须同时满足以下全部硬性指标（对应内核常量 `MEGA_FACADE_STANDARD_LIMITS`）：

| 检查维度 | 强制阈值 / 纪律 | 工程依据与验证点 |
|---|---|---|
| **体素精度** | 精确 `0.0625 m`（`16` 格/米） | 超过 `16 m` 的巨构拆分为 `<= 16 m`（`256` 格/轴）零接缝模块化子件，严禁放大格距 |
| **LOD0 顶点硬顶** | **`<= 330,000` 顶点**（单件 / 主体模块） | 采用块级量化着色（`8x4` / `12x6` / `16x8` / `24x12` 砌块粒度）+ 实心遮蔽内芯 + 节制背墙，较逐体素高频噪点自然削减 `30%–50%` 顶点数，保证 RTX 4060 桌面端与展馆流畅 |
| **建筑立体浮雕深度** | 常规立面 **`>= 2–4` 格**（`0.125–0.25 m`），主拱龛/飞扶壁/门廊藻井 **`>= 10–16` 格**（`0.625–1.0 m`） | 结合 `ArchitecturalRelief`（`wallFrame` / `archRing` / `steppedPier`）与 `recessedReliefColor()` 离散景深分级着色，禁止大面积单薄平板死墙 |
| **色彩色相丰富度** | **`>= 5` 个可辨 chromatic hue buckets**（15 度色相桶，饱和度差可辨） | 严禁整栋单调灰/炭黑/米白“平色大盒子”；通过底座、主墙、嵌带、金属构件、发光窗与有机植被形成远中近三段层次 |
| **水平面零斜纹** | **`0` 条 `u = x + z` 45 度斜向斑马条纹** | 屋顶、女儿墙顶面、城墙步道、广场地坪与挑台必须使用正交 `(x, z)` 铺装（`plane: 'xz'` 或默认正交 3D 砌块），立面使用切面投影 `plane: 'xy'`（前后墙）或 `plane: 'zy'`（侧墙） |
| **零预设静态水体** | **`0` 格烘焙假水体素** | 所有引水槽、蓄水池、喷泉、船闸、暗渠与港池一律只造**空置闭合干壳**（`closedShell: true, initialMass: 0`），并在侧车声明纯数据 `fluidContainers`（进出水口、溢流口、容积包络）交由 Godot/Rust 真物理引擎动态注排 |
| **跨引擎纯 JS 约束** | **`0` 条 `three` 导入** | 所有新/改超大建筑模块严禁导入 `three`；位姿用纯 `{ x, y, z }`，`kineticParts` / `atomicSpec` / `interactionSockets` / `fluidContainers` 一律为纯数据侧车 |
| **语义材质 ID 强制** | 全表面使用显式语义材质键 | 必须使用语义材质（如 `stone`、`ashlar`、`plaster`、`timber`、`tile`、`glaze`、`iron`、`brass`、`glass`、`foliage`、`emissive_rune`），支撑 Godot 4.7 Forward+ 按材质拆分 PBR 粗糙度/金属度/次表面/HDR 发光 |

> **与 §4.1 逐体素采样的关系说明**：§4.1 对常规中小单体建筑（`< 16 m`）默认推荐逐体素 `paint()` 精细采样；而对于 `16 m–288 m` 超大巨构，逐体素高频 RGB 噪点会打碎贪心网格并导致 `L01–L20` 膨胀至 `454K–4.47M` 顶点，因此**超大建筑统一采用 `MegaFacadeCraftV2` 块级量化砌石 + 课程对齐风化带**，在保留精确 `0.0625 m` 实体雕刻与精细微构件（铁艺、窗棂、拱券、柱头、浮雕）的同时，把立面顶点控制在 `<= 330,000` 硬顶之内。

### 10.2 七大超大建筑立面文法家族（`FACADE_GRAMMAR_PRESETS`）

主城高差分层支持经用户拍板的 **Opt 1 / Opt 2 / Opt 3 混合分区策略**（低层海港/护岸用 `OPT1`，中层城防/要塞/圣殿用 `OPT3`，顶层卫城/礼仪宫墙用 `OPT2`）；同时，**其余所有超大建筑必须沿用同一套多尺度工艺与顶点效率方法论，采用彼此截然不同的立面文法（`OPT4–OPT7` 及后续分区专属文法）**。

全部 **7 套官方立面文法预设**已冻结导出于 `src/core/VoxelV3SurfaceCraft.js` 的 `FACADE_GRAMMAR_PRESETS`：

| 预设 ID | 中文名与视觉母题 | 典型地标与区划 | 砌块量子 (`W x H`) | 浮雕深度 | 语义材质集合 |
|---|---|---|---|---|---|
| `OPT1_ASHLAR_WEATHERING` | **精砌条石与多带风化**：错缝蜜色石灰岩 + 潮湿青苔玄武岩底座 + 檐下雨痕 + 暴晒泛白女儿墙 | 海港海墙、码头护岸、石拱桥、船闸、下层挡土墙（`Tier 0–1`） | `24 x 8` 格（顶面 `24 x 16`） | 常规 `>= 3` 格 / 盲拱 `>= 12` 格 | `stone`, `ashlar`, `iron`, `brass`, `glass`, `foliage`, `emissive_rune` |
| `OPT2_POLYCHROME_MOSAIC` | **多色嵌带与拱龛镶嵌壁画**：暖奶油洞石 + 岩青/赤陶水平嵌带 + 凹陷拱形壁画马赛克龛 + 镀金拱顶石与希腊回纹腰线 | 卫城礼仪城墙、帝国广场、王宫冠顶、大朝圣仪仗石阶（`Tier 4–5`） | `24 x 12` 格（顶面 `24 x 16`） | 常规 `>= 3` 格 / 拱龛 `>= 12` 格 | `stone`, `ashlar`, `tile`, `glaze`, `iron`, `brass`, `emissive_rune` |
| `OPT3_BUTTRESS_IRON_IVY` | **阶梯飞扶壁、锻铁拉杆与攀缘常春藤**：深挑阶梯哥特扶壁 + 尖拱柳叶/玫瑰花窗 + 暖琥珀背光彩玻 + 锻铁锚板挑灯 + 扎根攀爬常春藤 | 城防关隘、悬崖堡垒、玫瑰窗大圣殿、行会棱堡、双子天桥塔（`Tier 2–3`） | `22 x 9` 格（顶面 `24 x 16`） | 常规 `>= 4` 格 / 扶壁 `>= 15` 格 | `stone`, `ashlar`, `timber`, `iron`, `brass`, `glass`, `foliage`, `emissive_rune` |
| `OPT4_CLASSICAL_COLONNADE_COFFERED` | **古典槽纹柱廊、藻井门廊与浮雕山花**：凹槽淡大理石/石灰岩巨柱列 + 深凹门廊藻井天花 + 斑岩底浮雕山花檐壁 + 青铜柱头 | 大议院、万神庙、帝国大图书馆、市政高等法院、柱廊会堂 | `20 x 10` 格（顶面 `20 x 20`） | 常规 `>= 4` 格 / 门廊藻井 `>= 16` 格 | `stone`, `ashlar`, `brass`, `iron`, `glaze`, `emissive_rune` |
| `OPT5_MERCANTILE_TIMBER_COPPER` | **商行石拱廊、悬挑深橡木构与铜绿穹顶**：底层精砌暖砂岩拱廊 + 上层悬挑深烟熏橡木半木构连廊 + 赤陶/氧化铜绿肋拱穹顶与商铺遮篷 | 万国大巴扎圆厅、总行会交易宫殿、海港海关署、保税商馆 | `16 x 8` 格（顶面 `16 x 16`） | 常规 `>= 3` 格 / 拱廊悬挑 `>= 10` 格 | `stone`, `ashlar`, `plaster`, `timber`, `tile`, `brass`, `iron`, `glass`, `emissive_rune` |
| `OPT6_BASALT_FORTRESS_AQUEDUCT` | **巨块粗琢玄武岩、锤锻青铜箍与叠拱引水桥墩**：巨石粗琢暗玄武岩砌块 + 铆钉锤锻青铜箍带 + 多层叠拱高架引水墩 + 堞口突堞牛腿（干槽 `fluidContainers`） | 大港海门灯塔、跨河要塞引水巨桥、峡谷叠拱高架桥、水力要塞 | `24 x 12` 格（顶面 `24 x 16`） | 常规 `>= 4` 格 / 叠拱突堞 `>= 14` 格 | `stone`, `ashlar`, `iron`, `brass`, `foliage`, `emissive_rune` |
| `OPT7_TRAVERTINE_LATTICE_HANGING_GARDEN` | **暖砂岩镂空窗格、阶梯空中花园与天文浑仪铜环**：日晒暖杏砂岩/洞石 + 几何镂空石花窗屏（窗格/圆眼） + 阶梯空中花园种植台 + 镀金天文黄铜浑仪环与青金石嵌饰 | 帝国天文观星台、大城竞技圆剧场、悬崖造船台、阶梯空中花园 | `20 x 8` 格（顶面 `20 x 16`） | 常规 `>= 4` 格 / 镂空露台 `>= 12` 格 | `stone`, `ashlar`, `glaze`, `tile`, `brass`, `timber`, `foliage`, `emissive_rune` |

### 10.3 反克隆多元文法铁律（Anti-Clone Mandate）

1. **严禁跨地标整墙克隆**：每个新建或重制的超大建筑必须按其所属城市区划、功能定位与建筑文化，从 `OPT1–OPT7` 中择一最契合的主立面文法（或在多层级巨构中按高差组合主次文法），**严禁把同一套 `MC-13` 或单一城墙立面配方复制粘贴到毫无关联的议院、商行、灯塔、剧场或天文台上**。
2. **禁止与 `OPT1/2/3` 视觉同质化**：凡不属于海港挡土墙、卫城礼仪墙或哥特城防堡垒的大型公共建筑，优先选用 `OPT4`（古典柱廊藻井）、`OPT5`（商行木构铜绿穹顶）、`OPT6`（巨石玄武岩青铜引水墩）或 `OPT7`（暖砂岩镂空窗格与空中花园），确保城市天际线在 `5 m–2 km` 视距下具备鲜明分区轮廓与文化识别度。
3. **模块化拼装零接缝与干式水力契约**：所有含多层堆叠子件的巨构须传递统一的 `yOffset`（世界 Y 体素偏移）保证上下砌层对齐；凡含水渠、喷泉、船闸、暗渠、浴池或蓄水池的超大建筑，必须声明空壳 `fluidContainers`（`closedShell: true, initialMass: 0`），严禁任何蓝/青静态假水体素。

### 10.4 共享内核辅助 API 用法（`src/core/VoxelV3SurfaceCraft.js`）

云端与本地资产模块统一直接从 `src/core/VoxelV3SurfaceCraft.js` 导入以下纯 JS、零分配辅助函数：

- **`paint(kind, base, opts)`**：传统 12 预设画刷，现已修复 `ashlar` 与 `plaster` 的 `u = x + z` 水平斜纹缺陷，支持显式 `{ plane: 'xy' | 'zy' | 'xz', courseH, blockW, blockD, mortar, yOffset }`；不传 `opts` 时默认启用正交 3D 砌块投影，100% 兼容全库既有 109 个资产包。
- **`dressedBlockColor(x, y, z, opts)`**：面向超大立面的块级错缝条石/地砖着色器；支持 `plane: 'xy' | 'zy' | 'xz'` 或默认正交 3D 砌块，按 `blockW x courseH` 整块量化色调，天然友好贪心网格。
- **`verticalWeatheringMod(hex, y, height, opts)`**：按石材皮层（`courseH`）量化对齐的 4 段垂直风化调制器（潮湿青苔底座 -> 溅水下墙 -> 日照中墙 -> 檐下雨痕与暴晒泛白顶冠），不打碎块内水平合并。
- **`bandedCourseColor(x, y, z, opts)`**：多色水平嵌带、希腊回纹腰线（`inlaid_key`）、古典三陇板/墙间板交错檐壁（`checker_frieze`）与锤锻青铜铆钉箍带（`bronze_band`）生成器，支持显式 `bands: [{ y0, y1, ... }]` 标高带与周期带。
- **`recessedReliefColor(baseHex, depthOffset, opts)`**：按 `stepSize`（默认 `2` 格）离散分级的建筑景深着色器；凹陷面（`depthOffset < 0`）施加冷调环境阴影，凸出构件（`depthOffset > 0`）施加暖调日光提亮。
- **`createMegaFacadePainter(presetId, opts)`**：一键组合 `FACADE_GRAMMAR_PRESETS[presetId]` 的块级砌石/嵌带、皮层风化与景深分级，返回零分配 `(x, y, z) => hex` 回调，支持 `mode: 'wall' | 'banded' | 'plinth' | 'deck' | 'back'` 与 `plane: 'xy' | 'zy' | 'xz'`。

```js
import {
  FACADE_GRAMMAR_PRESETS,
  createMegaFacadePainter,
  dressedBlockColor,
  verticalWeatheringMod,
  bandedCourseColor,
  recessedReliefColor,
} from '../../../../core/VoxelV3SurfaceCraft.js';

const wallFront = createMegaFacadePainter('OPT4_CLASSICAL_COLONNADE_COFFERED', {
  plane: 'xy',
  wallHeight: 192,
});
const roofDeck = createMegaFacadePainter('OPT4_CLASSICAL_COLONNADE_COFFERED', {
  mode: 'deck',
  plane: 'xz',
});
const cofferShadow = recessedReliefColor(FACADE_GRAMMAR_PRESETS.OPT4_CLASSICAL_COLONNADE_COFFERED.palette.wall[0], -6);
```

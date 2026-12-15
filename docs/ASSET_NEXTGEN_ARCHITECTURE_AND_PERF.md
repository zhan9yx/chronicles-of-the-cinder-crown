# 烬冠之门 | Voxel V3.2 资产架构与桌面性能

适用 Part 3A。保留 [00 的 Tier A / B](voxel_v3_skills/00_CORE_VOXEL_V3_AND_ADMISSION_STANDARD.md#v32)、原验收器和冻结合约。能力通过可选描述与共享驱动接入。本次没有迁移资产包，也没有把示范建筑放进既有城市。

## 六项决定

| 问题 | 制作时交付 | 运行时负责 |
|---|---|---|
| 皇宫、深井、桥港怎样保持尺度 | 分翼、分跨、门洞、局部原点、三档同包络外壳、独立房间 | 模块库共享几何，按片区实例化、分级、加载内厅 |
| 风车和布怎样动 | 具名子件、轴、支点、速比、布面尺寸和固定边 | 一个机构驱动器取样，GPU 负责布面顶点 |
| 玻璃和水怎样表现 | 开口、窗棂、玻璃薄面、池岸、喷口和水帘锚点 | 半透明窗材质按世界时间发光，水面使用动态法线和近似反射 |
| 抽屉和储物逻辑放在哪里 | 分件网格、行程、容器规格和插槽 | 统一拾取与占位、阻尼、锁、事务、存档及卸载 |
| 如何复用生物动作 | 原五态骨架、运动原型和物种参数 | 基础姿态、次级动作、个体相位、待机和前摇分层求解 |
| 桌面怎样追求 60 FPS | 每档交付可核算的网格、轮廓及碰撞 | 先保轮廓，再按距离和预算升级。整帧验收以打包端帧时为准 |

## 所有权与接入

~~~text
UnifiedOpenWorldDirector
  PackWorldHydrator
    原型缓存       LOD0 + 兼容外壳几何
    PackAssetRuntime
      MaterialChannels + KineticAndWaterDriver
      DesktopRenderBudgetManager
      各区的静态外壳、声明过的动态子件与骨骼克隆
  InteriorFurnishingRuntimeAdapter
    InteriorFurnishingAndFurnitureInteraction
      ArticulatedFurnitureController
~~~

- [PackWorldHydrator](../src/world/PackWorldHydrator.js) 在固定五城与外圈聚落的共同注册点挂载。首次水合、异步替换、逐帧更新和卸载走同一路径。原始视觉句柄释放前提取壳、材质通道和可选动作绑定。道路、门、OBB、地基和任务锚点仍用原始尺度。远景代理不参与射线拾取。
- [PackAssetRuntime](../src/core/asset_runtime/PackAssetRuntime.js) 从单网格建筑的 inspectGrid 数据出发，将相邻 4³ 格保守合并，再按 3³ 合并。对每档从外界空气做六邻域填充，封闭空腔不生成内部面。重新贪心网格化并匹配原型跨度，每档一个不透明批次。薄屋顶得以保留，局部细洞可能收窄，外部可达的内部面仍可能留存。没有单一可用网格的旧模型保留原表现。新巨构优先交手工三档。
- 原型只生成一次代理，实例复用 BufferGeometry。区卸载注销分级、动态件和姿态，释放临时实例缓冲。材质、原型几何随世界释放。预算管理器借用三档，房间工厂把房间所有权交给管理器。工厂必须返回带 dispose 的句柄，且只释放自己拥有的资源。
- [运行示范](../src/core/asset_runtime/NextGenExemplarBuilders.js) 与内容包分开。通过 `buildPalaceGate({driver,budget,createInterior})`、`buildWindmillFountain(driver)` 得到可加入场景的 root。通过 `furnitureEntry(false/true)` 取得可直接放置的药柜或箱子。将真实 fauna 包的 entries 传给 `buildMotionPair` 可取灰狼与梅花鹿。示范用于验证结构，美术准入仍需逐件完成。

## 巨构与动态通道

[08 巨构](voxel_v3_skills/08_MONUMENTAL_STRUCTURES_AND_LANDMARKS.md) 和 [拼装器](../src/core/asset_runtime/MonumentalModularAssembler.js) 约定了一段一个原点、同模块同档一个 InstancedMesh。宫门示范包含正面 12 跨、两翼各 5 跨、2 座尖塔。近景实体 24 个，从逐个提交的 24 批合成 2 批；另用 1 批绘制 10 窗、1 批绘制 2 旗。近档合计 12,662 个实例展开顶点、4 批、50,660 字节唯一几何与实例缓冲。实例化省提交和重复存储，顶点工作仍乘以实例数。长桥和大型庭院应按可见段分组，避免一角入镜拖出整个城区。

[09 混合材质](voxel_v3_skills/09_KINETICS_CLOTH_GLASS_AND_WATER.md) 定义四类声明。[机构驱动](../src/core/asset_runtime/KineticAndWaterDriver.js) 用绝对秒数算旋转、摆动，使用世界小时算钟面。齿轮按有符号速比联动，桥和吊机向命令位置阻尼收敛。[PartTransform](../src/core/asset_runtime/PartTransform.js) 每次从绑定姿态求解，支持轴心偏离网格原点。驱动只变换已有节点，跨帧没有重建机构网格。

| [共享通道](../src/core/asset_runtime/MaterialChannels.js) | 绘制与取舍 |
|---|---|
| opaque_voxel | 顶点色承载材质差异和烘焙 AO。用于模块与中远景壳。 |
| cloth_wind | 带细分的实例平面，顶边或左边位移为零。固定边距离平方控制振幅，片元导数还原褶皱明暗。 |
| glass_window | 单遍双面透明、不开深度写入、不投影。日间发光强度为零，夜间平滑升至 1.45。旧建筑独立 emissive_glass 缓冲兼容此通道。 |
| water_surface | 池面和水帘合批，水柱按独立拓扑另成一批。双向法线滚动、视角菲涅耳、深浅渐变、泡沫环和竖向 UV 滚动。 |
| emissive_glow | 独立自亮装饰，无新增点光源。 |

五个逻辑通道限制材质对象的种类。实例色、灯光、阴影、雾等仍可能造成程序变体。玻璃需要原网格开洞，已焊入墙体的窗与水不会自动分离。单边布不处理碰撞，水面采用天色近似，透明批次内部不逐窗深度排序。镜头穿窗、水帘前后以及剧烈天气均列入实机复查。

## 室内交互与存档

[10 家具](voxel_v3_skills/10_INTERACTIVE_ARTICULATED_FURNITURE.md) 对应 [目录](../src/world/interior/InteriorAssetCatalogIndex.js)、[插槽和交易](../src/systems/InteriorFurnishingAndFurnitureInteraction.js)、[关节控制器](../src/world/interior/ArticulatedFurnitureController.js)。稳定的 placement / instance / container ID 标识同一件家具。目录把运动余量纳入放置包络，原摆设算法继续检查通路。slide、hinge、pivot 共用绑定姿态与指数阻尼。只有未到达目标的关节进入更新集合。

[室内适配器](../src/app/InteriorFurnishingRuntimeAdapter.js) 每 0.25 秒查附近房间，在局部房间边界外 1.5 m 内提前生成，退到 3 m 外卸载。关节每帧采样。巨构的可选房间工厂按入口 8 / 13 m 进退，两套机制分配给不同房间。超大场地须逐翼登记入口，避免普通建筑 26 m 查询半径漏掉远端。

按 [F] 通过原插槽完成接近、占位及退出。拾取宿主可把 hitObject 交给同一入口选中具体抽屉。锁和插槽占用优先于动作。物品堆、容量、锁和 commandId 回执只有一份账本，储物会话延用 deposit / withdraw。退房时清理临时姿态引用，保留纯数据。[主程序](../src/main.js) 在既有快速和正式存档共用的扩展切片中保存 furniture，包含 version、containers 和 poses。读档恢复开度、目标和回执，玩家重新取得占位。未接入专属背包面板、开锁玩法或音频资源，已有调用方可订阅声音与会话回调。

## 生物

[11 动作](voxel_v3_skills/11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md) 将原有 [V3 骨架](../src/core/VoxelV3RigKernel.js) 的姿态采样与实例状态分离。[运动参数](../src/core/creature_motion/CreatureMotionDNA.js) 选择八种原型，[驱动](../src/core/creature_motion/CreatureMotionDriver.js) 在原五态之后叠加姿态。原始缓冲释放后，区域克隆保留各自姿态，按稳定 ID 错相。没有 motionProfile 的手写动作保持原路径。

灰狼以 1.83 Hz 低头巡游，鹿以 1.14 Hz 移动并低头啃草；测试固定同一相位以隔离物种差异。鸟翼允许滑翔，蛇与水生物按节传播弯曲，甲壳类腿部错相，巨兽加长受力和攻击前摇。战斗系统仍掌握真实命中时刻。动作层不承担寻路、地面 IK 或生态决策。

## 桌面预算与可重复基线

[预算管理器](../src/core/asset_runtime/DesktopRenderBudgetManager.js) 读取当前渲染档位，支持构造时显式指定 desktopProfile。下表限制**注册到管理器的对象**。整帧另按 [RenderBudget](../src/engine/RenderBudget.js) 验收。预留的差额供地表、角色、粒子和后处理等使用。

| 档位 | 顶点 | 三角形 | 颜色遍批次 | 投影网格 | 活动骨架 | 可见缓冲 MiB | 整帧批次 / 三角形 / 估算 GPU MiB |
|---|---:|---:|---:|---:|---:|---:|---|
| low / Low Power | 460,000 | 230,000 | 64 | 20 | 16 | 96 | 160 / 350,000 / 256 |
| balanced / Apple Silicon Balanced | 900,000 | 450,000 | 88 | 36 | 32 | 160 | 220 / 600,000 / 384 |
| high / Desktop High | 1,500,000 | 750,000 | 150 | 60 | 56 | 256 | 350 / 1,000,000 / 640 |

- [距离策略](../src/core/asset_runtime/AssetCadence.js) 以世界焦点到段原点的三维距离选档。小于 35 m 取 LOD0，35 至不足 95 m 取 LOD1，95 至 240 m 取 LOD2，超过 240 m 剔除。有相机时另做包围球视锥测试。机构和骨架近处全速、中距至多约 12 Hz、远处暂停。GPU 将中距时间量化，远处使用静态相位，仍有顶点着色成本。
- 先为可见远档预留顶点、三角形和批次，再从近到远尝试目标档。入账前检查上限，超限逐档降低，最低档仍超限才隐藏。骨架超额冻结动作。投影网格数约束潜在投影者，实际阴影遍仍由原有脏帧和视锥策略控制。重复几何字节按 ArrayBuffer 去重，顶点和三角形按实例展开。活动缓冲不包含未释放的缓存、纹理、驱动开销和渲染目标。
- 通过 `hydrator.getStats().renderedBuildings` 取当前统计。该值包含已注册外壳和巨构，rig 计数还覆盖声明过的区域姿态。独立家具、其他演员和全部街景不在建筑几何统计内。整帧须另读 renderer.info 和 FrameProbe。距离、世界时钟和预算更新均沿用原调度入口。

### 自由港复现

在仓库根执行 `node --test --test-name-pattern "real Freeport" tests/asset-nextgen-runtime.test.js`。测试真实加载 31 栋建筑，以平地广场原点为焦点，不引入相机视锥收益。原始 LOD0 主颜色遍共 6,316,100 顶点和 88 批。均衡档为 **898,812 顶点、449,406 三角形、34 批、9 个投影网格、36,936,048 字节活动缓冲**。LOD0 / 1 / 2 各 4 / 3 / 24 栋，预算降档 15 栋，剔除 0 栋。顶点减少约 85.8%，批次减少约 61.4%。这是同一组真实几何的提交量比较，尚未测得 Tauri 帧率。

实建仍会构造原始 LOD0。单独无头冷构建观测约 78 秒，完整加载测试因并发与机器负载有波动。首屏缓存、离线预制与后台构建仍有工作量。优先把三档缓冲按条目、种子变体和版本预制，先交付远档，再按接近方向流入近档；在没有缓存命中、加载延迟与峰值内存测量前保留当前回退路径。

### 打包验收

1. 在 Apple Silicon 与中档独显 PC 分别跑发行版，记录芯片、系统、窗口分辨率、实际 DPR、电源档与渲染档。拆开首次进城和热缓存巡游。
2. 同一种子复跑广场转身、港口俯瞰、沿街进入药铺、开启箱柜、回街、雨夜穿越桥港。每条路径预热后采样至少 60 秒，记录 P50/P95/P99 帧时、CPU 世界耗时、GPU 耗时、总批次、三角形、程序数、活动骨架和估算显存。
3. 目标稳定 60 FPS，P95 ≤16.7 ms；逐档对照整帧上限。重点复查 35/95 m 跳变、降档后的门洞、远处窗色、布边、玻璃排序和近景阴影。连续往返五次核对几何、程序、插槽与存储数是否稳定。不得用单遍顶点下降替代验收。

## Session 2 缺口与移交顺序

在 d28d3ba 按 100 包公开条目读取到 2,661 件，V3 为 2,217 件。条目或 furnishingMeta 中 1,156 件已有 interactionSockets。新四种动态数组、motionProfile、articulations、storageProfile 和 shellSpec 的同名字段均未在这些描述符上出现。此计数不检查构造器内部临时返回值，亦不代表没有相似造型。按 ID 关键词查到 13 件风车、水车、钟楼或吊桥候选，16 件喷泉、浴场或瀑布候选，5 件柜箱候选。对应 [前 13 波快扫](voxel_v3/WAVE01_13_FAST_SCAN_SUMMARY.md) 只能作选样依据。

| 顺序 | 子类和样件 | 交付与观察点 |
|---|---|---|
| 1 | 动力与水工。c5_rur_waterwheel_grain_mill、c5_civ_carillon_astronomic_clocktower、c8_dwb_mech_cable_drawbridge_pier | 先拆轴心和联动件，再复核水线、可见钟面与桥头净空 |
| 1 | 软织、彩窗、池面。c1_civic_dawn_crown_twin_belfry_sanctuary、c5_civ_griffin_basin_fountain_plaza_pavilion | 开窗剔除填块，分离帘面、池水和喷口。白天与夜间各验 |
| 1 | 关节收纳。c1_furn_apothecary_herb_drawer_cabinet、c8_shop_furn_guild_dossier_cabinet | 先做一柜两屉、一对开门、一个带盖储物箱，验证移动、存读、退出 |
| 1 | 四足与群体。c2_fauna_northern_grey_wolf、c2_fauna_forest_sika_deer | 同相位对照，再扩至翼类、游泳、蛇行、甲壳、悬浮和巨兽 |
| 2 | 王城与宗教巨构 | 从 c8_dwb_mech_centennial_throne_dais 等局部件盘点起，补皇宫前庭、王座挑空、祭廊、飞扶壁、钟塔梯井 |
| 2 | 深井与城市入口 | 补主塔外壳、升降井、分层门厅、广场前门和要塞瓮城；把普通悬赏大厅与总会总部按功能分开 |
| 3 | 跨海与货运 | 以 c1_civic_greyharbor_gantry_drydock_shipyard 为参照补桥墩、连续桥跨、吊机轨道、船台和装卸节点 |

每条先交一件可玩切片、三档实测、正侧远景、状态切换与卸载记录。保留道路、地形、碰撞和交互旧字段。全库派工和七类逐件美术复核另属 Part 3B。
